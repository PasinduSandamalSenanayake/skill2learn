import { markTest, openTest } from '@/lib/access'

/**
 * The questions of a section's test, for students who may use the whole course. Send
 * `answers` (the position of each chosen answer, from 0) to have them marked instead. The
 * right answers are only sent after passing. The classroom page asks this.
 */
export async function POST(request: Request) {
  const body = await request.json().catch(() => null)
  const slug = typeof body?.slug === 'string' ? body.slug.slice(0, 120) : ''
  const section = Number.isInteger(body?.section) ? body.section : 0
  const headers = { 'Cache-Control': 'no-store' }

  try {
    const answer = Array.isArray(body?.answers)
      ? await markTest(slug, section, body.answers, request)
      : await openTest(slug, section, request)
    return Response.json(answer, { headers })
  } catch (error) {
    // For example the database can't be reached.
    console.error(error)
    return Response.json({ reason: 'offline' }, { status: 503, headers })
  }
}
