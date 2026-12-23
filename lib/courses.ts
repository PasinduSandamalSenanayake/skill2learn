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
/** A multiple choice question. `correct` is the right answer's position, from 0. */
export type Question = { question: string; answers: string[]; correct: number }
/** The ID keeps students' results with the test when sections are moved or renamed. */
export type SectionTest = { id: string; questions: Question[] }
export type Section = { title: string; lectures: Lecture[]; test?: SectionTest }

/** What public pages may know about a lecture: never which video it plays. */
export type PublicLecture = { title: string; duration: string; preview: boolean; hasVideo: boolean }
export type PublicSection = {
  title: string
  lectures: PublicLecture[]
  /** How many questions the section's test has. 0 when there is no test. */
  questions: number
}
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
  /** The normal price in Sri Lankan rupees. 0 means free. */
  price: number
  /** What students pay while there is a discount. null, or missing in older courses: no discount. */
  salePrice?: number | null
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

/** Every question has this many answers. */
export const ANSWER_COUNT = 4

/** How much of a section's test must be right to pass it. */
export const PASS_PERCENT = 60

/** How many right answers pass a test with this many questions. */
export function neededToPass(questions: number) {
  return Math.ceil((questions * PASS_PERCENT) / 100)
}

export function publicSections(sections: Section[]): PublicSection[] {
  return sections.map(({ title, lectures, test }) => ({
    title,
    questions: test?.questions.length ?? 0,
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

/** The highest price a course can have, in rupees. */
export const MAX_PRICE = 1_000_000

/** The parts of a course that say what it costs. */
export type Priced = Pick<Course, 'price' | 'salePrice'>

/** For example "Rs. 4,990", from whole rupees. */
export function formatPrice(price: number) {
  // The space doesn't break, so a line never ends with "Rs."
  return price === 0 ? 'Free' : `Rs.\u00a0${Math.round(price).toLocaleString('en-US')}`
}

/** What a student pays now. */
export function currentPrice({ price, salePrice }: Priced) {
  return salePrice ?? price
}

/** How much is off, as a whole percentage. 0 when there is no discount. */
export function discountPercent({ price, salePrice }: Priced) {
  return salePrice == null ? 0 : Math.round((1 - salePrice / price) * 100)
}

/** The price after taking off a percentage, in whole rupees. */
export function priceAfter(price: number, percent: number) {
  return Math.round((price * (100 - percent)) / 100)
}

/** Whether the discount is 1% to 99%. A course with everything off has the price 0 instead. */
export function isDiscount(course: Priced) {
  const percent = discountPercent(course)
  return percent >= 1 && percent <= 99
}

/** The price in a sentence, for example "Rs. 3,493 (30% off Rs. 4,990)". */
export function priceText(course: Priced) {
  const now = formatPrice(currentPrice(course))
  return course.salePrice == null ? now : `${now} (${discountPercent(course)}% off ${formatPrice(course.price)})`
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
