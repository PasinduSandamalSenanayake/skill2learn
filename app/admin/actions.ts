'use server'

import { randomUUID } from 'node:crypto'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { endSession, requireAdmin, startSession } from '@/lib/admin-auth'
import {
  ANSWER_COUNT,
  DURATION_PATTERN,
  isDiscount,
  LEVELS,
  MAX_PRICE,
  VIDEO_ID_PATTERN,
  type Course,
  type FormState,
  type Lecture,
  type Question,
  type Section,
} from '@/lib/courses'
import { enroll, removeCourseEnrollments, removeEnrollment } from '@/lib/enrollments'
import { NotConnectedError } from '@/lib/firestore'
import { removeCourseProgress } from '@/lib/progress'
import { MAX_IMAGE_BYTES } from '@/lib/shrink-image'
import { deleteImage, imageExtension, readStore, saveImage, updateStore } from '@/lib/store'

// Anyone can send a request straight to these functions without opening the
// admin pages, so every one except logIn and logOut must call requireAdmin().

function text(formData: FormData, name: string, maxLength: number) {
  const value = formData.get(name)
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : ''
}

/** Runs a save. When the database can't be reached, the form stays open with everything in it. */
async function attempt(save: () => Promise<FormState>): Promise<FormState> {
  try {
    return await save()
  } catch (error) {
    if (error instanceof NotConnectedError) return { message: error.message }
    console.error(error)
    return { message: 'This could not be saved. Check your internet connection, then try again.' }
  }
}

// ---------------------------------------------------------------- Login

export type LoginState = { message: string; username: string } | undefined

export async function logIn(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const username = text(formData, 'username', 50)
  const password = formData.get('password')
  const result = await startSession(username, typeof password === 'string' ? password : '')

  if (result === 'ok') redirect('/admin')

  const messages = {
    invalid: 'Wrong username or password.',
    locked: 'Too many wrong attempts. Wait one minute, then try again.',
    'not-configured': 'The admin login has not been set up yet.',
  }
  return { message: messages[result], username }
}

export async function logOut() {
  await endSession()
  redirect('/admin/login')
}

// -------------------------------------------------------------- Courses

function clean(value: unknown, maxLength: number) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : ''
}

/** Reads one section's test. Questions that were left completely empty are skipped. */
function parseQuestions(raw: unknown, section: string): { questions: Question[]; error?: string } {
  const questions: Question[] = []
  for (const [index, item] of (Array.isArray(raw) ? raw : []).slice(0, 100).entries()) {
    const question = clean(item?.question, 1000)
    const answers = Array.from({ length: ANSWER_COUNT }, (_, position) => clean(item?.answers?.[position], 500))
    const correct: unknown = item?.correct
    if (!question && !answers.some(Boolean)) continue

    const name = `Question ${index + 1} in the test of "${section}"`
    if (!question) return { questions, error: `${name} has no question text.` }
    if (!answers.every(Boolean)) return { questions, error: `${name} needs all ${ANSWER_COUNT} answers.` }
    if (new Set(answers).size < ANSWER_COUNT) return { questions, error: `${name} has the same answer twice.` }
    if (typeof correct !== 'number' || !(correct in answers)) {
      return { questions, error: `${name} has no correct answer yet. Select the circle beside it.` }
    }
    questions.push({ question, answers, correct })
  }
  return { questions }
}

function parseSections(json: string): { sections: Section[]; error?: string } {
  let raw: unknown
  try {
    raw = JSON.parse(json || '[]')
  } catch {
    raw = null
  }
  if (!Array.isArray(raw)) return { sections: [], error: 'The course content could not be read.' }

  const sections: Section[] = []
  const testIds = new Set<string>()
  for (const [index, item] of raw.slice(0, 100).entries()) {
    const title = clean(item?.title, 150)
    const lectures: Lecture[] = (Array.isArray(item?.lectures) ? item.lectures : [])
      .slice(0, 200)
      .map((lecture: Record<string, unknown> | null) => {
        const videoId = clean(lecture?.videoId, 60)
        // Firestore can't store a missing value, so empty ones are left out.
        return {
          title: clean(lecture?.title, 150),
          duration: clean(lecture?.duration, 10),
          ...(videoId && { videoId }),
          ...(lecture?.preview === true && { preview: true }),
        }
      })
      .filter((lecture: Lecture) => lecture.title || lecture.duration || lecture.videoId)

    const { questions, error } = parseQuestions(item?.questions, title || `Section ${index + 1}`)
    if (!title && lectures.length === 0 && questions.length === 0 && !error) continue
    if (!title) return { sections, error: `Section ${index + 1} needs a title.` }
    if (error) return { sections, error }
    for (const lecture of lectures) {
      if (!lecture.title) {
        return { sections, error: `A lecture in "${title}" needs a title.` }
      }
      if (lecture.duration && !DURATION_PATTERN.test(lecture.duration)) {
        return { sections, error: `Write the length of "${lecture.title}" like 05:20.` }
      }
      if (lecture.videoId && !VIDEO_ID_PATTERN.test(lecture.videoId)) {
        return { sections, error: `The video of "${lecture.title}" isn’t a Bunny video ID.` }
      }
    }
    // A test keeps its ID while its questions change, so students who passed stay passed.
    const saved = clean(item?.testId, 36)
    const id = /^[0-9a-f-]{36}$/.test(saved) && !testIds.has(saved) ? saved : randomUUID()
    testIds.add(id)
    sections.push({ title, lectures, ...(questions.length > 0 && { test: { id, questions } }) })
  }
  return { sections }
}

async function readUpload(formData: FormData, name: string) {
  const file = formData.get(name)
  if (!(file instanceof File) || file.size === 0) return null
  if (file.size > MAX_IMAGE_BYTES) return { error: 'This image is too large. Choose a smaller one.' }
  const bytes = Buffer.from(await file.arrayBuffer())
  const extension = imageExtension(bytes)
  if (!extension) return { error: 'Choose a JPG, PNG or WebP image.' }
  return { bytes, extension }
}

function uniqueSlug(title: string, id: string, courses: Course[]) {
  const base =
    title
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .slice(0, 80)
      .replace(/^-+|-+$/g, '') || 'course'
  const taken = new Set(courses.filter((course) => course.id !== id).map((course) => course.slug))
  let slug = base
  for (let number = 2; taken.has(slug); number++) slug = `${base}-${number}`
  return slug
}

export async function saveCourse(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin()
  const publishing = formData.get('status') === 'published'

  const failure = await attempt(() => storeCourse(formData, publishing))
  if (failure) return failure

  revalidatePath('/', 'layout')
  const comingSoon = formData.get('comingSoon') === 'on'
  redirect(`/admin?notice=${publishing ? (comingSoon ? 'coming-soon' : 'published') : 'draft'}`)
}

async function storeCourse(formData: FormData, publishing: boolean): Promise<FormState> {
  const courseId = text(formData, 'id', 50)
  const errors: Record<string, string> = {}

  const price = Math.round(Number(text(formData, 'price', 20) || '0'))
  // Empty when there is no discount. The form works out the percentage from it.
  const sale = text(formData, 'salePrice', 20)
  const salePrice = sale ? Math.round(Number(sale)) : null
  const level = text(formData, 'level', 30)
  const { sections, error: sectionsError } = parseSections(text(formData, 'sections', 500_000))
  const details = {
    title: text(formData, 'title', 120),
    description: text(formData, 'description', 600),
    categoryId: text(formData, 'categoryId', 50),
    level: LEVELS.find((option) => option === level) ?? LEVELS[0],
    comingSoon: formData.get('comingSoon') === 'on',
    language: text(formData, 'language', 50) || 'English',
    price,
    salePrice,
    instructor: text(formData, 'instructor', 80),
    outcomes: text(formData, 'outcomes', 5000)
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 20),
    sections,
  }
  const image = await readUpload(formData, 'image')
  const avatar = await readUpload(formData, 'avatar')

  if (!details.title) errors.title = 'Enter a title.'
  if (!(price >= 0 && price <= MAX_PRICE)) {
    errors.price = `Enter a price from 0 to ${MAX_PRICE.toLocaleString('en-US')} rupees.`
  } else if (salePrice !== null && !isDiscount({ price, salePrice })) {
    errors.salePrice = 'Enter a price from 1% to 99% below the normal price, or leave it empty.'
  }
  if (sectionsError) errors.sections = sectionsError
  if (image?.error) errors.image = image.error
  if (avatar?.error) errors.avatar = avatar.error
  if (publishing) {
    // A draft can be unfinished, but the public page needs these.
    if (!details.description) errors.description = 'Enter a description before publishing.'
    if (!details.categoryId) errors.categoryId = 'Choose a category before publishing.'
    if (!details.instructor) errors.instructor = 'Enter the instructor before publishing.'
    const saved = (await readStore()).courses.find((course) => course.id === courseId)
    if (!image && !saved?.image) errors.image = 'Add a course image before publishing.'
  }
  if (Object.keys(errors).length > 0) {
    return { message: 'The course was not saved. Fix the fields marked in red.', errors }
  }

  const newImage = image?.bytes ? await saveImage(image.bytes, image.extension) : ''
  const newAvatar = avatar?.bytes ? await saveImage(avatar.bytes, avatar.extension) : ''

  const result = await updateStore((store): { unused: string[]; failure?: FormState } => {
    const discard = [newImage, newAvatar]
    if (details.categoryId && !store.categories.some(({ id }) => id === details.categoryId)) {
      const message = 'That category was deleted. Choose another one.'
      return { unused: discard, failure: { message, errors: { categoryId: message } } }
    }

    const existing = store.courses.find((course) => course.id === courseId)
    if (courseId && !existing) {
      return { unused: discard, failure: { message: 'This course was deleted.' } }
    }

    const id = existing?.id ?? randomUUID()
    const course: Course = {
      rating: null,
      reviews: 0,
      ...existing,
      ...details,
      id,
      // Keep the address of a public course, so links to it don't break.
      slug:
        existing?.status === 'published'
          ? existing.slug
          : uniqueSlug(details.title, id, store.courses),
      status: publishing ? 'published' : 'draft',
      image: newImage || existing?.image || '',
      avatar: newAvatar || existing?.avatar || '',
    }
    if (existing) store.courses[store.courses.indexOf(existing)] = course
    else store.courses.unshift(course)
    return {
      unused: [newImage && existing?.image, newAvatar && existing?.avatar].filter(
        (address): address is string => Boolean(address)
      ),
    }
  })

  await Promise.all(result.unused.map(deleteImage))
  return result.failure
}

export async function deleteCourse(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin()
  const id = text(formData, 'id', 50)

  const failure = await attempt(async () => {
    const removed = await updateStore((store) => {
      const index = store.courses.findIndex((course) => course.id === id)
      return index === -1 ? null : store.courses.splice(index, 1)[0]
    })
    if (removed) {
      await Promise.all([removed.image, removed.avatar].map(deleteImage))
      // The course is gone already, so leftover students and progress are not worth failing for.
      await Promise.all(
        [removeCourseEnrollments, removeCourseProgress].map((remove) =>
          remove(removed.id).catch((error) => console.error(error))
        )
      )
    }
    return undefined
  })
  if (failure) return failure

  revalidatePath('/', 'layout')
  redirect('/admin?notice=deleted')
}

// ------------------------------------------------------------- Students

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Lets a student open a course, usually after they have paid. */
export async function grantAccess(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin()
  const email = text(formData, 'email', 200).toLowerCase()
  const courseId = text(formData, 'courseId', 50)

  if (!EMAIL_PATTERN.test(email)) {
    const message = 'Enter the email address the student logs in with.'
    return { message, errors: { email: message } }
  }

  return attempt(async () => {
    const course = (await readStore()).courses.find((item) => item.id === courseId)
    if (!course) {
      const message = 'Choose a course.'
      return { message, errors: { courseId: message } }
    }
    const added = await enroll(course.id, email, '', 'admin')
    revalidatePath('/admin/students')
    return {
      done: true,
      message: added
        ? `${email} can now open “${course.title}”.`
        : `${email} could already open “${course.title}”.`,
    }
  })
}

export async function removeAccess(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin()
  const id = text(formData, 'id', 400)

  const failure = await attempt(async () => {
    await removeEnrollment(id)
    return undefined
  })
  if (failure) return failure

  revalidatePath('/admin/students')
}

// ----------------------------------------------------------- Categories

export async function saveCategory(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin()
  const id = text(formData, 'id', 50)
  const name = text(formData, 'name', 60)
  if (!name) return { message: 'Enter a category name.' }

  const failure = await attempt(() =>
    updateStore((store) => {
      const sameName = (other: { id: string; name: string }) =>
        other.id !== id && other.name.toLowerCase() === name.toLowerCase()
      if (store.categories.some(sameName)) {
        return { message: `There is already a category called "${name}".` }
      }

      if (!id) {
        store.categories.push({ id: randomUUID(), name })
        return undefined
      }
      const category = store.categories.find((item) => item.id === id)
      if (!category) return { message: 'This category was deleted.' }
      category.name = name
      return undefined
    })
  )
  if (failure) return failure

  revalidatePath('/', 'layout')
}

export async function deleteCategory(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin()
  const id = text(formData, 'id', 50)

  const failure = await attempt(() =>
    updateStore((store) => {
      if (store.courses.some((course) => course.categoryId === id)) {
        return { message: 'Move its courses to another category first.' }
      }
      store.categories = store.categories.filter((category) => category.id !== id)
      return undefined
    })
  )
  if (failure) return failure

  revalidatePath('/', 'layout')
}
