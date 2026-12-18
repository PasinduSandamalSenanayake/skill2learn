// Types and small helpers shared by the public site and the admin panel.

export const LEVELS = ['All Levels', 'Beginner', 'Intermediate', 'Advanced'] as const

export type Lecture = { title: string; duration: string }
export type Section = { title: string; lectures: Lecture[] }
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

export type FormState = { message?: string; errors?: Record<string, string> } | undefined

export const DURATION_PATTERN = /^\d{1,3}:[0-5]\d$/

export function formatPrice(price: number) {
  return price === 0 ? 'Free' : `$${price.toFixed(2)}`
}

/** How many lectures there are, and their length in seconds (0 when none has one). */
export function lectureTotals(sections: Section[]) {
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
export function lectureSummary(sections: Section[]) {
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
