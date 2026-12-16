import 'server-only'
import { randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, unlink, writeFile } from 'node:fs/promises'
import path from 'node:path'
import type { Category, Course } from './courses'

// Courses live in data/store.json and uploaded images in data/uploads.
// This is the only file that knows that, so moving to a database such as
// Supabase later means changing this file and nothing else.
const DATA_DIR = path.join(/* turbopackIgnore: true */ process.cwd(), 'data')
const STORE_FILE = path.join(DATA_DIR, 'store.json')
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads')

export type Store = { categories: Category[]; courses: Course[] }

/** What the site shows until the first change is saved in the admin panel. */
const SEED: Store = {
  categories: [
    { id: 'data-science', name: 'Data Science' },
    { id: 'web-development', name: 'Web Development' },
    { id: 'ui-ux-design', name: 'UI/UX Design' },
  ],
  courses: [
    {
      id: '1',
      slug: 'learn-python-programming-for-machine-learning',
      status: 'published',
      title: 'Learn Python Programming for Machine Learning',
      description:
        'Start with Python basics and work up to training your first machine learning models.',
      categoryId: 'data-science',
      level: 'Beginner',
      language: 'English',
      price: 0,
      instructor: 'Sandamal Senanayake',
      avatar: '/profile.png',
      image: '/free2.png',
      outcomes: [],
      sections: [],
      rating: 4.5,
      reviews: 120,
    },
  ],
}

function isMissing(error: unknown) {
  return (error as NodeJS.ErrnoException).code === 'ENOENT'
}

export async function readStore(): Promise<Store> {
  try {
    return JSON.parse(await readFile(STORE_FILE, 'utf8'))
  } catch (error) {
    // Only a missing file falls back to the seed. A damaged one must not be
    // silently replaced.
    if (isMissing(error)) return structuredClone(SEED)
    throw error
  }
}

async function writeStore(store: Store) {
  await mkdir(DATA_DIR, { recursive: true })
  const temporary = `${STORE_FILE}.tmp`
  await writeFile(temporary, JSON.stringify(store, null, 2))
  // Renaming swaps the whole file at once, so a crash can't leave half of it.
  // Windows refuses while an antivirus scan has the file open, so try again.
  for (let attempt = 1; ; attempt++) {
    try {
      return await rename(temporary, STORE_FILE)
    } catch (error) {
      if (attempt === 5) throw error
      await new Promise((resolve) => setTimeout(resolve, attempt * 50))
    }
  }
}

// Shared through globalThis because the dev server can load this file twice.
const shared = globalThis as typeof globalThis & { storeQueue?: Promise<unknown> }

/** Runs changes one at a time so two saves can't overwrite each other. */
export function updateStore<T>(change: (store: Store) => T): Promise<T> {
  const run = async () => {
    const store = await readStore()
    const result = change(store)
    await writeStore(store)
    return result
  }
  const result = (shared.storeQueue ?? Promise.resolve()).then(run, run)
  shared.storeQueue = result.catch(() => {})
  return result
}

export async function getPublishedCourses() {
  const { courses } = await readStore()
  return courses.filter((course) => course.status === 'published')
}

export async function getPublishedCourse(slug: string) {
  const { courses, categories } = await readStore()
  const course = courses.find((item) => item.slug === slug && item.status === 'published')
  if (!course) return null
  const category = categories.find((item) => item.id === course.categoryId)?.name ?? ''
  return { ...course, category }
}

const IMAGE_TYPES = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' } as const
const IMAGE_NAME = /^[0-9a-f-]{36}\.(png|jpg|webp)$/

/** Checks the file's first bytes, because its name and type can be faked. */
export function imageExtension(bytes: Buffer): keyof typeof IMAGE_TYPES | null {
  if (bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') return 'png'
  if (bytes.subarray(0, 3).toString('hex') === 'ffd8ff') return 'jpg'
  if (bytes.toString('latin1', 0, 4) === 'RIFF' && bytes.toString('latin1', 8, 12) === 'WEBP') {
    return 'webp'
  }
  return null
}

/** Saves an image and returns its address on the site. */
export async function saveImage(bytes: Buffer, extension: keyof typeof IMAGE_TYPES) {
  const name = `${randomUUID()}.${extension}`
  await mkdir(UPLOADS_DIR, { recursive: true })
  await writeFile(path.join(UPLOADS_DIR, name), bytes)
  return `/uploads/${name}`
}

export async function readImage(name: string) {
  const extension = IMAGE_NAME.exec(name)?.[1] as keyof typeof IMAGE_TYPES | undefined
  if (!extension) return null
  try {
    return { bytes: await readFile(path.join(UPLOADS_DIR, name)), type: IMAGE_TYPES[extension] }
  } catch (error) {
    if (isMissing(error)) return null
    throw error
  }
}

/** Deletes an uploaded image. Ignores images that ship with the site. */
export async function deleteImage(address: string) {
  const name = address.replace('/uploads/', '')
  if (!address.startsWith('/uploads/') || !IMAGE_NAME.test(name)) return
  await unlink(path.join(UPLOADS_DIR, name)).catch((error) => {
    // The course is already saved, so a leftover file is not worth failing for.
    if (!isMissing(error)) console.error(`Could not delete ${address}`, error)
  })
}
