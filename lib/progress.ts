import 'server-only'
import { FieldValue } from 'firebase-admin/firestore'
import { database } from './firestore'

// Firestore's "progress" collection has one document for each student in each course,
// listing the videos they have watched. It lists Bunny video IDs rather than lesson
// numbers, so the ticks stay on the right lessons when the admin reorders them.

const progress = () => database().collection('progress')

function documentFor(courseId: string, email: string) {
  // Named like the enrollments, which also know students by their email.
  return progress().doc(`${courseId}_${encodeURIComponent(email.toLowerCase())}`)
}

export async function watchedVideos(courseId: string, email: string): Promise<string[]> {
  const watched = (await documentFor(courseId, email).get()).get('watched')
  return Array.isArray(watched) ? watched : []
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
