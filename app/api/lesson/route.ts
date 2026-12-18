import { openLesson } from '@/lib/access'

/** The video for one lesson, if the person asking may watch it. The classroom page asks this. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const slug = typeof body?.slug === 'string' ? body.slug.slice(0, 120) : ''
  const lesson = Number.isInteger(body?.lesson) ? body.lesson : 0

  try {
    return Response.json(await openLesson(slug, lesson, request), { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    // For example the database can't be reached.
    console.error(error)
    return Response.json({ reason: 'offline' }, { status: 503, headers: { 'Cache-Control': 'no-store' } })
  }
}
