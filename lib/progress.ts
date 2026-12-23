import 'server-only'
import { FieldValue } from 'firebase-admin/firestore'
import { database } from './firestore'

// Firestore's "progress" collection has one document for each student in each course,
// listing the videos they have watched and the section tests they have passed. It lists
// Bunny video IDs and test IDs rather than lesson and section numbers, so the ticks stay in
// the right places when the admin reorders them.

/** The student's best result in a test they passed. */
export type PassedTest = { correct: number; total: number }

const progress = () => database().collection('progress')

function documentFor(courseId: string, email: string) {
  // Named like the enrollments, which also know students by their email.
  return progress().doc(`${courseId}_${encodeURIComponent(email.toLowerCase())}`)
}

/** The watched videos' IDs, and the passed tests by their ID. */
export async function savedProgress(
  courseId: string,
  email: string
): Promise<{ videos: string[]; tests: Record<string, PassedTest> }> {
  const { watched, tests } = (await documentFor(courseId, email).get()).data() ?? {}
  return { videos: Array.isArray(watched) ? watched : [], tests: tests ?? {} }
}

export async function savePassedTest(
  courseId: string,
  email: string,
  testId: string,
  { correct, total }: PassedTest
) {
  const now = Date.now()
  await documentFor(courseId, email).set(
    {
      courseId,
      email: email.toLowerCase(),
      tests: { [testId]: { correct, total, passedAt: now } },
      updatedAt: now,
    },
    { merge: true }
  )
}

/** Ticks a video as watched, or takes the tick off. */
export async function markVideo(courseId: string, email: string, videoId: string, watched: boolean) {
  await documentFor(courseId, email).set(
    {
      courseId,
      email: email.toLowerCase(),
      watched: watched ? FieldValue.arrayUnion(videoId) : FieldValue.arrayRemove(videoId),
      updatedAt: Date.now(),
    },
    { merge: true }
  )
}

/** Called when a course is deleted. */
export async function removeCourseProgress(courseId: string) {
  const { docs } = await progress().where('courseId', '==', courseId).get()
  // A batch can hold up to 500 changes.
  for (let start = 0; start < docs.length; start += 500) {
    const batch = database().batch()
    docs.slice(start, start + 500).forEach((document) => batch.delete(document.ref))
    await batch.commit()
  }
}
