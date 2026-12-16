import Link from 'next/link'
import { plural } from '@/lib/courses'
import { getPublishedCourses, readStore } from '@/lib/store'
import Carousel from './carousel'
import Icon from './icons'

// Categories have no picture of their own, so they take turns with these.
const ARTWORK = [
  <svg key="shapes" viewBox="0 0 300 360" preserveAspectRatio="xMidYMid slice" className="h-full w-full bg-emerald-500">
    <g fill="none" strokeWidth="2">
      <circle cx="120" cy="150" r="130" className="stroke-emerald-300" />
      <circle cx="120" cy="150" r="80" className="stroke-emerald-300" />
    </g>
    <rect x="120" y="60" width="150" height="150" rx="24" transform="rotate(45 195 135)" className="fill-blue-500" />
    <rect x="130" y="100" width="130" height="130" rx="22" transform="rotate(12 195 165)" className="fill-emerald-700" />
    <circle cx="75" cy="82" r="14" className="fill-white" />
  </svg>,
  <svg key="bars" viewBox="0 0 300 360" preserveAspectRatio="xMidYMid slice" className="h-full w-full bg-slate-900">
    <circle cx="228" cy="82" r="38" className="fill-blue-500" />
    <rect x="34" y="190" width="48" height="190" rx="14" className="fill-emerald-700" />
    <rect x="96" y="140" width="48" height="240" rx="14" className="fill-emerald-500" />
    <rect x="158" y="165" width="48" height="220" rx="14" className="fill-emerald-400" />
    <rect x="220" y="96" width="48" height="290" rx="14" className="fill-emerald-300" />
    <path d="m34 130 62-48 60 26 66-56" fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className="stroke-white" />
  </svg>,
  <svg key="window" viewBox="0 0 300 360" preserveAspectRatio="xMidYMid slice" className="h-full w-full bg-blue-500">
    <circle cx="270" cy="60" r="110" className="fill-emerald-400" />
    <g transform="rotate(-8 150 150)">
      <rect x="42" y="66" width="200" height="160" rx="16" className="fill-white" />
      <path d="M42 82a16 16 0 0 1 16-16h168a16 16 0 0 1 16 16v14H42Z" className="fill-slate-900" />
      <circle cx="60" cy="81" r="4" className="fill-emerald-400" />
      <circle cx="74" cy="81" r="4" className="fill-emerald-300" />
      <rect x="60" y="114" width="72" height="92" rx="10" className="fill-emerald-100" />
      <rect x="146" y="116" width="78" height="12" rx="6" className="fill-emerald-500" />
      <rect x="146" y="140" width="60" height="12" rx="6" className="fill-slate-300" />
      <rect x="146" y="164" width="70" height="12" rx="6" className="fill-slate-300" />
    </g>
  </svg>,
  <svg key="rings" viewBox="0 0 300 360" preserveAspectRatio="xMidYMid slice" className="h-full w-full bg-emerald-200">
    <circle cx="110" cy="120" r="92" className="fill-emerald-500" />
    <circle cx="196" cy="186" r="92" className="fill-blue-500 opacity-80" />
    <circle cx="196" cy="186" r="46" className="fill-emerald-50" />
    <rect x="66" y="78" width="78" height="78" rx="18" transform="rotate(20 105 117)" className="fill-slate-900" />
  </svg>,
]

export default async function CategorySection() {
  const [courses, { categories }] = await Promise.all([getPublishedCourses(), readStore()])
  if (categories.length === 0) return null

  return (
    <section className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]">
      <div>
        <h2 className="text-2xl font-bold leading-tight tracking-tight text-slate-900 sm:text-3xl">
          We are passionate about empowering learners{' '}
          <em className="text-emerald-600">Worldwide</em>
        </h2>
        <p className="mt-3 leading-relaxed text-slate-600">
          High-quality, accessible & engaging education. Our mission is to offer a diverse range of
          courses.
        </p>
      </div>

      <Carousel label="Categories">
        {categories.map(({ id, name }, i) => {
          const count = courses.filter((course) => course.categoryId === id).length
          return (
            <li
              key={id}
              className="w-[72%] shrink-0 snap-start sm:w-[calc((100%-1rem)/2)] md:w-[calc((100%-2rem)/3)]"
            >
              <Link
                href={`/courses?category=${id}`}
                className="group relative block aspect-[4/5] overflow-hidden rounded-2xl focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-slate-900"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none"
                >
                  {ARTWORK[i % ARTWORK.length]}
                </span>
                <span className="absolute inset-x-2 bottom-2 block rounded-xl bg-white p-4">
                  <span className="block font-semibold text-slate-900">{name}</span>
                  <span className="mt-2 flex items-center justify-between text-sm text-slate-500">
                    {count > 0 ? plural(count, 'course') : 'Coming soon'}
                    <Icon
                      name="arrow"
                      className="h-5 w-5 text-slate-900 transition-transform group-hover:translate-x-1"
                    />
                  </span>
                </span>
              </Link>
            </li>
          )
        })}
      </Carousel>
    </section>
  )
}
