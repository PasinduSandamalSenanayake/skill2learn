import { lessonProgress, markLesson, studentFrom } from '@/lib/access'

/**
 * Which lessons the logged-in student may tick, and which they have ticked as watched, by
 * lesson number, and the numbers of the sections whose test they have passed. Send `lesson` and `watched` (true or false) to tick a lesson or take its
 * tick off first. The classroom page asks this.
 */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const slug = typeof body?.slug === 'string' ? body.slug.slice(0, 120) : ''
  const lesson = Number.isInteger(body?.lesson) ? body.lesson : 0
  const headers = { 'Cache-Control': 'no-store' }

  try {
    const student = await studentFrom(request)
    if (lesson && typeof body?.watched === 'boolean') await markLesson(slug, lesson, body.watched, student)
    return Response.json(await lessonProgress(slug, student), { headers })
  } catch (error) {
    // For example the database can't be reached.
    console.error(error)
    return Response.json({ open: null, watched: null, passed: null }, { status: 503, headers })
  }
}
