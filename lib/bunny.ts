import 'server-only'
import { createHash } from 'node:crypto'

// Course videos live in a Bunny Stream library. Its number is public: it is part of every
// video's address. The two keys are secret, and "npm run bunny:setup" adds them to .env.local.
export const LIBRARY_ID = '846762'
const API_KEY = process.env.BUNNY_STREAM_API_KEY
const TOKEN_KEY = process.env.BUNNY_STREAM_TOKEN_KEY

/** A video link stops working after this long, so a copied one is soon useless. */
const LINK_SECONDS = 6 * 60 * 60

/** Whether the keys have been added: the API key lists videos, the token key signs links. */
export const bunnyKeys = { api: Boolean(API_KEY), token: Boolean(TOKEN_KEY) }

/** The address of Bunny's player for one video, signed so that only this site can make it. */
export function playerUrl(videoId: string) {
  const url = new URL(`https://player.mediadelivery.net/embed/${LIBRARY_ID}/${videoId}`)
  if (TOKEN_KEY) {
    const expires = String(Math.floor(Date.now() / 1000) + LINK_SECONDS)
    const token = createHash('sha256').update(TOKEN_KEY + videoId + expires).digest('hex')
    url.searchParams.set('token', token)
    url.searchParams.set('expires', expires)
  }
  url.searchParams.set('autoplay', 'false')
  // Students who come back carry on from where they stopped.
  url.searchParams.set('rememberPosition', 'true')
  return url.href
}

export type Video = {
  id: string
  title: string
  seconds: number
  /** False while Bunny is still preparing it. */
  ready: boolean
  /** The name of its collection in Bunny, or '' when it isn't in one. */
  collection: string
}

export class BunnyError extends Error {}

/** Bunny's number for a video that has finished processing. */
const FINISHED = 4

async function ask(path: string) {
  let response: Response
  try {
    response = await fetch(`https://video.bunnycdn.com/library/${LIBRARY_ID}/${path}`, {
      headers: { AccessKey: API_KEY ?? '', accept: 'application/json' },
      cache: 'no-store',
      signal: AbortSignal.timeout(10_000),
    })
  } catch (error) {
    throw new BunnyError('Bunny couldn’t be reached. Check your internet connection.', { cause: error })
  }
  if (response.status === 401) {
    throw new BunnyError('Bunny didn’t accept the API key. Run "npm run bunny:setup" again.')
  }
  if (!response.ok) throw new BunnyError(`Bunny answered with error ${response.status}.`)
  return response.json()
}

/** For the course form: the videos, or why they couldn't be loaded. */
export async function videosForForm(): Promise<{ videos: Video[] | null; videoProblem?: string }> {
  try {
    return { videos: await listVideos() }
  } catch (error) {
    console.error(error)
    const reason = error instanceof BunnyError ? error.message : 'Bunny sent something unexpected.'
    return { videos: null, videoProblem: `The video list couldn’t be loaded. ${reason}` }
  }
}

/** Every video in the library, for the admin panel. null until the API key is added. */
export async function listVideos(): Promise<Video[] | null> {
  if (!API_KEY) return null
  // One page holds up to 1000, which is far more than this site needs.
  const [videos, collections] = await Promise.all([
    ask('videos?itemsPerPage=1000&orderBy=title'),
    ask('collections?itemsPerPage=1000'),
  ])
  const names = new Map<string, string>(
    collections.items.map((collection: { guid: string; name: string }) => [collection.guid, collection.name])
  )
  return videos.items.map(
    (video: { guid: string; title: string; length: number; status: number; collectionId?: string }) => ({
      id: video.guid,
      title: video.title,
      seconds: video.length,
      ready: video.status === FINISHED,
      collection: names.get(video.collectionId ?? '') ?? '',
    })
  )
}
