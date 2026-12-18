import Image from 'next/image'
import Link from 'next/link'
import Icon from './icons'

const POINTS = [
  { icon: 'book', label: 'Tools and resources' },
  { icon: 'level', label: 'Expert guidance' },
  { icon: 'chat', label: 'Supportive community' },
  { icon: 'path', label: 'Structured paths' },
] as const

export default function LearnMeSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="grid items-center gap-10 rounded-3xl bg-slate-900 px-6 py-12 sm:px-10 lg:grid-cols-[5fr_6fr] lg:py-16">
        <div>
          <h2 className="text-2xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
            Growth Skill With <span className="text-emerald-500">Learn4Skill</span> Academy &
            Accelerate to your Better future
          </h2>
          <p className="mt-4 leading-relaxed text-slate-300">
            Embrace the transformative journey of learning with Learn4Skill. Knowledge becomes a
            catalyst for progress and innovation.
          </p>

          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {POINTS.map(({ icon, label }) => (
              <li key={label} className="flex items-center gap-3 text-sm font-semibold text-white">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
                  <Icon name={icon} className="h-4 w-4" />
                </span>
                {label}
              </li>
            ))}
          </ul>

          <Link
            href="/courses"
            className="mt-8 inline-flex min-w-48 justify-center rounded-lg bg-white px-6 py-3 text-sm font-bold text-slate-900 transition-colors hover:bg-emerald-100"
          >
            Browse Course
          </Link>
        </div>

        {/* Three photos: one tall, two stacked beside it */}
        <div className="grid h-72 grid-cols-[3fr_2fr] grid-rows-2 gap-3 sm:h-96 sm:gap-4">
          <div className="relative row-span-2 overflow-hidden rounded-2xl bg-emerald-100">
            <Image
              src="https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=800&q=80"
              alt="Expert Instructor"
              fill
              unoptimized
              className="object-cover object-top"
            />
          </div>
          <div className="relative overflow-hidden rounded-2xl bg-emerald-500">
            <Image
              src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=600&q=80"
              alt="Students collaborating"
              fill
              unoptimized
              className="object-cover"
            />
          </div>
          <div className="relative overflow-hidden rounded-2xl bg-blue-500">
            <Image
              src="https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?auto=format&fit=crop&w=600&q=80"
              alt="Student with headphones"
              fill
              unoptimized
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
