import { checkEnrolled, studentFrom } from '@/lib/access'

/** Whether the logged-in student is in a course. The button on the course page asks this. */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const slug = typeof body?.slug === 'string' ? body.slug.slice(0, 120) : ''

  try {
    const enrolled = await checkEnrolled(slug, await studentFrom(request))
    return Response.json({ enrolled }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    console.error(error)
    return Response.json({ enrolled: false }, { status: 503, headers: { 'Cache-Control': 'no-store' } })
  }
}
