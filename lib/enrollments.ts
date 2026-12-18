import 'server-only'
import { database } from './firestore'

// Firestore's "enrollments" collection has one document for each student in each course.
// Students are known by their email, so the admin can give access to someone who pays
// before they have made an account.

export type Enrollment = {
  id: string
  courseId: string
  email: string
  /** '' when the admin added them. */
  name: string
  /** "free": they opened a free course. "admin": the admin gave them access. */
  via: 'free' | 'admin'
  createdAt: number
}

/** Firestore's error number for a document that already exists. */
const ALREADY_EXISTS = 6

const enrollments = () => database().collection('enrollments')

function documentFor(courseId: string, email: string) {
  // Emails may contain "/", which Firestore doesn't allow in a document's name.
  return enrollments().doc(`${courseId}_${encodeURIComponent(email.toLowerCase())}`)
}

export async function isEnrolled(courseId: string, email: string) {
  return (await documentFor(courseId, email).get()).exists
}

/** Adds the student to the course. Returns false when they were in it already. */
export async function enroll(courseId: string, email: string, name: string, via: Enrollment['via']) {
  try {
    await documentFor(courseId, email).create({
      courseId,
      email: email.toLowerCase(),
      name,
      via,
      createdAt: Date.now(),
    })
    return true
  } catch (error) {
    if ((error as { code?: unknown }).code === ALREADY_EXISTS) return false
    throw error
  }
}

/** Everyone in every course, newest first. */
export async function listEnrollments(): Promise<Enrollment[]> {
  const snapshot = await enrollments().orderBy('createdAt', 'desc').get()
  return snapshot.docs.map((document) => ({ ...(document.data() as Omit<Enrollment, 'id'>), id: document.id }))
}

export async function removeEnrollment(id: string) {
  await enrollments().doc(id).delete()
}

/** Called when a course is deleted. */
export async function removeCourseEnrollments(courseId: string) {
  const { docs } = await enrollments().where('courseId', '==', courseId).get()
  // A batch can hold up to 500 changes.
  for (let start = 0; start < docs.length; start += 500) {
    const batch = database().batch()
    docs.slice(start, start + 500).forEach((document) => batch.delete(document.ref))
    await batch.commit()
  }
}
