import { readImage } from '@/lib/store'

// Images uploaded from the admin panel are kept in the database and served from here.
export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params
  const image = await readImage(name)
  if (!image) return new Response('Not found', { status: 404 })

  return new Response(new Uint8Array(image.bytes), {
    headers: {
      'Content-Type': image.type,
      'X-Content-Type-Options': 'nosniff',
      // Every upload gets a new name, so a copy never goes out of date.
      // s-maxage lets the host keep a copy too, so the database is rarely asked.
      'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable',
    },
  })
}
