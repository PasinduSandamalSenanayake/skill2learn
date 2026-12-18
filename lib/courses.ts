// Types and small helpers shared by the public site and the admin panel.

export const LEVELS = ['All Levels', 'Beginner', 'Intermediate', 'Advanced'] as const

export type Lecture = {
  title: string
  duration: string
  /** The video's ID in Bunny Stream. Missing until one is chosen in the admin panel. */
  videoId?: string
  /** Anyone can watch it, even without an account. */
  preview?: boolean
}
export type Section = { title: string; lectures: Lecture[] }

/** What public pages may know about a lecture: never which video it plays. */
export type PublicLecture = { title: string; duration: string; preview: boolean; hasVideo: boolean }
export type PublicSection = { title: string; lectures: PublicLecture[] }
export type Category = { id: string; name: string }

export type Course = {
  id: string
  /** The last part of the public address: /courses/<slug> */
  slug: string
  status: 'draft' | 'published'
  /** Still being recorded: it shows on the site, but nobody can enrol yet. */
  comingSoon?: boolean
  title: string
  description: string
  categoryId: string
  level: string
  language: string
  /** US dollars. 0 means free. */
  price: number
  instructor: string
  /** Image paths, or '' when none has been uploaded. */
  avatar: string
  image: string
  outcomes: string[]
  sections: Section[]
  /** null until the course has reviews. */
  rating: number | null
  reviews: number
}

export type FormState =
  | {
      message?: string
      errors?: Record<string, string>
      /** The message reports a success rather than a problem. */
      done?: boolean
    }
  | undefined

export const DURATION_PATTERN = /^\d{1,3}:[0-5]\d$/

/** The shape of a Bunny Stream video ID. */
export const VIDEO_ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function publicSections(sections: Section[]): PublicSection[] {
  return sections.map(({ title, lectures }) => ({
    title,
    lectures: lectures.map((lecture) => ({
      title: lecture.title,
      duration: lecture.duration,
      preview: Boolean(lecture.preview && lecture.videoId),
      hasVideo: Boolean(lecture.videoId),
    })),
  }))
}

/** Lesson numbers count every lecture from 1, across all sections. */
export function findLecture<L>(sections: { lectures: L[] }[], lesson: number): L | undefined {
  return sections.flatMap((section) => section.lectures)[lesson - 1]
}

/** For example 05:20, from a length in seconds. */
export function formatDuration(seconds: number) {
  const whole = Math.max(0, Math.round(seconds))
  const minutes = String(Math.floor(whole / 60)).padStart(2, '0')
  return `${minutes}:${String(whole % 60).padStart(2, '0')}`
}

export function formatPrice(price: number) {
  return price === 0 ? 'Free' : `$${price.toFixed(2)}`
}

/** How many lectures there are, and their length in seconds (0 when none has one). */
export function lectureTotals(sections: { lectures: { duration: string }[] }[]) {
  const lectures = sections.flatMap((section) => section.lectures)
  const seconds = lectures.reduce((total, { duration }) => {
    if (!duration) return total
    const [minutes, rest] = duration.split(':').map(Number)
    return total + minutes * 60 + rest
  }, 0)
  return { count: lectures.length, seconds }
}

/** For example "45 min" or "2 hr 10 min". */
export function formatLength(seconds: number) {
  const total = Math.max(1, Math.round(seconds / 60))
  const hours = Math.floor(total / 60)
  const minutes = total % 60
  return [hours && `${hours} hr`, minutes && `${minutes} min`].filter(Boolean).join(' ')
}

export function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? '' : 's'}`
}

/** For example "2 lectures • 15 min". The time is left out when no lecture has one. */
export function lectureSummary(sections: { lectures: { duration: string }[] }[]) {
  const { count, seconds } = lectureTotals(sections)
  const lectures = plural(count, 'lecture')
  return seconds > 0 ? `${lectures} • ${formatLength(seconds)}` : lectures
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('')
}
