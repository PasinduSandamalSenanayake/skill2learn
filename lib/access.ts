import 'server-only'
import { getAuth } from 'firebase-admin/auth'
import { findLecture, type Lecture } from './courses'
import { enroll, isEnrolled } from './enrollments'
import { firebaseApp, isConnected } from './firestore'
import { playerUrl } from './bunny'
import { markVideo, watchedVideos } from './progress'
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

  const student = await studentFrom(request)
  if (!student) return { reason: 'login' }

  if (course.price === 0) {
    // Keep a list of who takes the free course, for the Students page.
    if (!(await isEnrolled(course.id, student.email))) {
      await enroll(course.id, student.email, student.name, 'free')
    }
    return { url: playerUrl(lecture.videoId) }
  }

  // Access is given by email, so a paid course needs proof that the email is theirs.
  if (!student.confirmed) return { reason: 'confirm' }
  if (!(await isEnrolled(course.id, student.email))) return { reason: 'buy' }
  return { url: playerUrl(lecture.videoId) }
}

/** Lesson numbers: the lessons the student may tick, and the ones they have ticked. */
export type LessonProgress = { open: number[]; watched: number[] }

export async function lessonProgress(slug: string, student: Student | null): Promise<LessonProgress> {
  const course = await getPublishedCourse(slug)
  if (!course || course.comingSoon || !student) return { open: [], watched: [] }

  const lectures = course.sections.flatMap((section) => section.lectures)
  const bought = course.price === 0 || (student.confirmed && (await isEnrolled(course.id, student.email)))
  const videos = new Set(await watchedVideos(course.id, student.email))
  return {
    open: lessonsWhere(lectures, (lecture) => bought || Boolean(lecture.preview)),
    watched: lessonsWhere(lectures, (lecture) => videos.has(lecture.videoId!)),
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
