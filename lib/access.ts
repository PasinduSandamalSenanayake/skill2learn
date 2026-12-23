import 'server-only'
import { getAuth } from 'firebase-admin/auth'
import { findLecture, neededToPass, type Course, type Lecture, type SectionTest } from './courses'
import { enroll, isEnrolled } from './enrollments'
import { firebaseApp, isConnected } from './firestore'
import { playerUrl } from './bunny'
import { markVideo, savedProgress, savePassedTest, type PassedTest } from './progress'
import { getPublishedCourse } from './store'

// Decides who may watch which lesson. The browser proves who is logged in by sending the
// token Firebase gave it. Previews are open to everyone, free courses to everyone who logs
// in, and paid courses to students the admin has added on the Students page.

type Student = { email: string; name: string; confirmed: boolean }

/** Why a lesson can't be shown: see the classroom page for what each one tells the student. */
export type Refusal = 'login' | 'confirm' | 'buy' | 'missing'
export type LessonAnswer = { url: string } | { reason: Refusal }

/** Who sent the request. null when no one is logged in, or the token is old or fake. */
export async function studentFrom(request: Request): Promise<Student | null> {
  const token = request.headers.get('authorization')?.match(/^Bearer (\S+)$/)?.[1]
  if (!token || !isConnected) return null
  try {
    const user = await getAuth(firebaseApp()).verifyIdToken(token)
    if (!user.email) return null
    return { email: user.email.toLowerCase(), name: user.name ?? '', confirmed: Boolean(user.email_verified) }
  } catch {
    return null
  }
}

/** Whether the student is already in the course, for the button on its page. */
export async function checkEnrolled(slug: string, student: Student | null) {
  const course = await getPublishedCourse(slug)
  if (!course || !student) return false
  return isEnrolled(course.id, student.email)
}

export async function openLesson(slug: string, lesson: number, request: Request): Promise<LessonAnswer> {
  const course = await getPublishedCourse(slug)
  const lecture = course && !course.comingSoon ? findLecture(course.sections, lesson) : undefined
  if (!course || !lecture?.videoId) return { reason: 'missing' }
  if (lecture.preview) return { url: playerUrl(lecture.videoId) }

  const reason = await refusal(course, await studentFrom(request))
  return reason ? { reason } : { url: playerUrl(lecture.videoId) }
}

/** Why the student can't use the whole course, or null when they can. */
async function refusal(course: Course, student: Student | null): Promise<Refusal | null> {
  if (!student) return 'login'

  if (course.price === 0) {
    // Keep a list of who takes the free course, for the Students page.
    if (!(await isEnrolled(course.id, student.email))) {
      await enroll(course.id, student.email, student.name, 'free')
    }
    return null
  }

  // Access is given by email, so a paid course needs proof that the email is theirs.
  if (!student.confirmed) return 'confirm'
  return (await isEnrolled(course.id, student.email)) ? null : 'buy'
}

/** A test as students see it: without the right answers. */
export type OpenTest = {
  questions: { question: string; answers: string[] }[]
  /** Their best result, once they have passed. */
  passed: PassedTest | null
}

/** "changed": the admin added or removed questions while the student was answering. */
export type MarkedTest =
  | {
      correct: number
      total: number
      passed: boolean
      /** Which questions were answered right. */
      right: boolean[]
      /** The right answers' positions. Only after passing, so a failed test can be tried again. */
      answers: number[] | null
    }
  | { reason: Refusal | 'changed' }

async function findTest(
  slug: string,
  section: number,
  request: Request
): Promise<{ reason: Refusal } | { course: Course; test: SectionTest; student: Student; best: PassedTest | null }> {
  const course = await getPublishedCourse(slug)
  const test = course && !course.comingSoon ? course.sections[section - 1]?.test : undefined
  if (!course || !test) return { reason: 'missing' }

  const student = await studentFrom(request)
  const reason = await refusal(course, student)
  if (reason || !student) return { reason: reason ?? 'login' }
  const best = (await savedProgress(course.id, student.email)).tests[test.id] ?? null
  return { course, test, student, best }
}

/** The questions of a section's test. Sections count from 1. */
export async function openTest(
  slug: string,
  section: number,
  request: Request
): Promise<OpenTest | { reason: Refusal }> {
  const found = await findTest(slug, section, request)
  if ('reason' in found) return { reason: found.reason }
  return {
    questions: found.test.questions.map(({ question, answers }) => ({ question, answers })),
    passed: found.best && { correct: found.best.correct, total: found.best.total },
  }
}

/** Marks a student's answers (positions from 0) and saves the result when they pass. */
export async function markTest(
  slug: string,
  section: number,
  chosen: unknown[],
  request: Request
): Promise<MarkedTest> {
  const found = await findTest(slug, section, request)
  if ('reason' in found) return { reason: found.reason }

  const { course, test, student, best } = found
  const total = test.questions.length
  if (chosen.length !== total) return { reason: 'changed' }
  const right = test.questions.map((question, index) => question.correct === chosen[index])
  const correct = right.filter(Boolean).length
  const passed = correct >= neededToPass(total)
  if (passed && (!best || correct / total > best.correct / best.total)) {
    await savePassedTest(course.id, student.email, test.id, { correct, total })
  }
  return { correct, total, passed, right, answers: passed ? test.questions.map((item) => item.correct) : null }
}

/**
 * Lesson numbers: the lessons the student may tick, and the ones they have ticked. And the
 * numbers of the sections whose test they have passed.
 */
export type LessonProgress = { open: number[]; watched: number[]; passed: number[] }

export async function lessonProgress(slug: string, student: Student | null): Promise<LessonProgress> {
  const course = await getPublishedCourse(slug)
  if (!course || course.comingSoon || !student) return { open: [], watched: [], passed: [] }

  const lectures = course.sections.flatMap((section) => section.lectures)
  const bought = course.price === 0 || (student.confirmed && (await isEnrolled(course.id, student.email)))
  const { videos, tests } = await savedProgress(course.id, student.email)
  return {
    open: lessonsWhere(lectures, (lecture) => bought || Boolean(lecture.preview)),
    watched: lessonsWhere(lectures, (lecture) => videos.includes(lecture.videoId!)),
    passed: course.sections.flatMap(({ test }, index) => (test && tests[test.id] ? [index + 1] : [])),
  }
}

/**
 * Ticks a lesson as watched, or takes the tick off. Only for lessons the student may watch.
 * Returns false when it wasn't saved.
 */
export async function markLesson(slug: string, lesson: number, watched: boolean, student: Student | null) {
  const course = await getPublishedCourse(slug)
  const lecture = course && !course.comingSoon ? findLecture(course.sections, lesson) : undefined
  if (!course || !lecture?.videoId || !student) return false

  const mayWatch =
    lecture.preview || course.price === 0 || (student.confirmed && (await isEnrolled(course.id, student.email)))
  if (!mayWatch) return false
  await markVideo(course.id, student.email, lecture.videoId, watched)
  return true
}

/** The numbers of the lessons that have a video and pass the test. */
function lessonsWhere(lectures: Lecture[], test: (lecture: Lecture) => boolean) {
  return lectures.flatMap((lecture, index) => (lecture.videoId && test(lecture) ? [index + 1] : []))
}
