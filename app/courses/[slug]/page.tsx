import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { EnrollButton } from '@/app/components/account'
import CourseContent from '@/app/components/course-content'
import Footer from '@/app/components/footer'
import Header from '@/app/components/header'
import Icon, { Star } from '@/app/components/icons'
import InstructorPhoto from '@/app/components/instructor-photo'
import Price from '@/app/components/price'
import { currentPrice, formatLength, lectureTotals, plural, publicSections } from '@/lib/courses'
import { courseData, JsonLd, pageMetadata, shortDescription } from '@/lib/seo'
import { getPublishedCourse } from '@/lib/store'

type Props = { params: Promise<{ slug: string }> }

// Builds each course page on its first visit and keeps it until something is saved in the
// admin panel, so visits don't each read the database.
export function generateStaticParams() {
  return []
}

/** The course's own title, description and link preview picture. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const course = await getPublishedCourse(slug)
  if (!course) return {}
  return pageMetadata({
    title: course.title,
    description: shortDescription(course.description),
    path: `/courses/${course.slug}`,
    image: course.image || undefined,
  })
}

export default async function CourseDetailsPage({ params }: Props) {
  const { slug } = await params;
  const course = await getPublishedCourse(slug)
  if (!course) notFound()

  const { count, seconds } = lectureTotals(course.sections)
  // Only the public parts go to the browser: never which video a lecture plays.
  const sections = publicSections(course.sections)
  const firstPreview = sections.flatMap((section) => section.lectures).findIndex((lecture) => lecture.preview) + 1
  const tests = sections.filter((section) => section.questions > 0).length
  const includes = [
    count > 0 && { icon: 'play' as const, label: plural(count, 'lecture') },
    seconds > 0 && { icon: 'clock' as const, label: `${formatLength(seconds)} in total` },
    tests > 0 && { icon: 'test' as const, label: plural(tests, 'section test') },
    { icon: 'level' as const, label: course.level },
    { icon: 'globe' as const, label: course.language },
  ].filter((item) => item !== false)

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-800 font-sans selection:bg-emerald-500 selection:text-white">
      {courseData(course).map((data) => (
        <JsonLd key={data['@type']} data={data} />
      ))}
      <Header />

      {/* Clips the dark band, which is wider than the page, without breaking the sticky card */}
      <main className="flex-1 overflow-x-clip">
        <div className="mx-auto grid max-w-7xl gap-x-12 px-4 pb-16 sm:px-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:grid-rows-[auto_1fr]">

          {/* 1. DARK BAND: course title & meta */}
          <div className="relative py-8 before:absolute before:inset-y-0 before:-left-[50vw] before:-right-[50vw] before:bg-slate-900 lg:py-12 lg:before:-right-[100vw]">
            <div className="relative">
              <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-2 text-sm font-bold text-emerald-400">
                <Link href="/courses" className="hover:text-emerald-300">Our Courses</Link>
                <Icon name="chevron" className="h-3.5 w-3.5 -rotate-90 text-white" />
                <Link href={`/courses?category=${course.categoryId}`} className="hover:text-emerald-300">
                  {course.category}
                </Link>
              </nav>

              <h1 className="text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
                {course.title}
              </h1>
              <p className="mt-4 text-lg leading-relaxed text-slate-300">{course.description}</p>

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-slate-300">
                {course.comingSoon && (
                  <span className="rounded bg-blue-600 px-2 py-1 text-xs font-bold text-white">
                    Coming soon
                  </span>
                )}
                <span className="rounded bg-emerald-100 px-2 py-1 text-xs font-bold text-emerald-800">
                  {course.level}
                </span>
                {course.rating === null ? (
                  <span>No reviews yet</span>
                ) : (
                  <span className="flex items-center gap-1.5">
                    <span className="font-bold text-amber-400">{course.rating}</span>
                    <Star />
                    <span>({plural(course.reviews, 'review')})</span>
                  </span>
                )}
                <span className="flex items-center gap-2">
                  <Icon name="globe" className="h-4 w-4" /> {course.language}
                </span>
              </div>

              <div className="mt-5 flex items-center gap-3 text-sm text-slate-300">
                <InstructorPhoto name={course.instructor} photo={course.avatar} />
                <span>
                  Created by <span className="font-semibold text-white">{course.instructor}</span>
                </span>
              </div>
            </div>
          </div>

          {/* 2. PRICE CARD: beside the page on large screens, under the title on small ones */}
          <aside className="relative z-10 -mx-4 -mt-px bg-slate-900 px-4 pb-8 sm:mx-0 sm:mt-0 sm:bg-transparent sm:px-0 sm:pb-0 sm:pt-8 lg:sticky lg:top-6 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
            <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl sm:grid sm:grid-cols-2 sm:items-center lg:block">
              <div className="relative aspect-[4/3] w-full bg-slate-800">
                <Image 
                  src={course.image}
                  alt={course.title}
                  fill
                  preload
                  sizes="(max-width: 1024px) 100vw, 360px"
                  className="object-cover" 
                />
              </div>

              <div className="p-6">
                <Price course={course} className="text-3xl font-bold text-slate-900" />

                {course.comingSoon ? (
                  <>
                    <p className="mt-5 rounded-lg bg-slate-100 py-3.5 text-center font-bold text-slate-600">
                      Coming soon
                    </p>
                    <p className="mt-3 text-sm text-slate-600">
                      We’re recording this course now. Check back soon to enrol.
                    </p>
                  </>
                ) : (
                  <>
                    <EnrollButton
                      slug={course.slug}
                      title={course.title}
                      price={currentPrice(course)}
                      className="mt-5 block w-full rounded-lg bg-emerald-500 py-3.5 text-center font-bold text-white transition-colors hover:bg-emerald-600"
                    />
                    {firstPreview > 0 && (
                      <Link
                        href={`/courses/${course.slug}/learn?lesson=${firstPreview}`}
                        className="mt-3 block w-full rounded-lg border border-slate-900 py-3 text-center font-bold text-slate-900 transition-colors hover:bg-emerald-50"
                      >
                        Watch a free preview
                      </Link>
                    )}
                  </>
                )}

                <ul className="mt-5 space-y-2.5 text-sm text-slate-600">
                  <li className="flex items-center gap-3">
                    <Icon name="check" className="h-4 w-4 text-emerald-500" /> Full Lifetime Access
                  </li>
                  {course.price > 0 && (
                    <li className="flex items-center gap-3">
                      <Icon name="check" className="h-4 w-4 text-emerald-500" /> 30-Day Money-Back Guarantee
                    </li>
                  )}
                </ul>
              </div>
            </div>
          </aside>

          {/* 3. MAIN CONTENT */}
          <div className="space-y-10 pt-8 lg:col-start-1 lg:row-start-2">
            {course.outcomes.length > 0 && (
              <section className="rounded-lg border border-slate-200 bg-white p-6">
                <h2 className="mb-5 text-2xl font-bold tracking-tight text-slate-900">
                  What you&apos;ll learn
                </h2>
                <ul className="grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2">
                  {course.outcomes.map((item, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm text-slate-600">
                      <Icon name="check" className="mt-0.5 h-4 w-4 text-emerald-500" />
                      {item}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section>
              <h2 className="mb-4 text-2xl font-bold tracking-tight text-slate-900">
                This course includes
              </h2>
              <ul className="grid grid-cols-1 gap-3 text-slate-600 sm:grid-cols-2">
                {includes.map(({ icon, label }) => (
                  <li key={label} className="flex items-center gap-3">
                    <Icon name={icon} className="h-5 w-5 text-slate-500" /> {label}
                  </li>
                ))}
              </ul>
            </section>

            {sections.length > 0 && (
              <CourseContent sections={sections} slug={course.comingSoon ? undefined : course.slug} />
            )}

            {course.outcomes.length === 0 && course.sections.length === 0 && (
              <p className="text-slate-600">The full course content will be added soon.</p>
            )}
          </div>

        </div>
      </main>

      <Footer />
    </div>
  )
}
