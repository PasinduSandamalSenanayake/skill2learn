import { readImage } from '@/lib/store'

// Next.js only serves files that were in public/ at build time, so images
// uploaded from the admin panel are served from here instead.
export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params
  const image = await readImage(name)
  if (!image) return new Response('Not found', { status: 404 })

  return new Response(new Uint8Array(image.bytes), {
    headers: {
      'Content-Type': image.type,
      'X-Content-Type-Options': 'nosniff',
      // Every upload gets a new name, so a copy never goes out of date.
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  })
}
