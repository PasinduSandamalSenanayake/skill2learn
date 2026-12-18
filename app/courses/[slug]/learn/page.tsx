import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import Footer from '@/app/components/footer'
import Header from '@/app/components/header'
import { publicSections } from '@/lib/courses'
import { getPublishedCourse } from '@/lib/store'
import Classroom from './classroom'

// Built on the first visit and kept until something is saved in the admin panel, like the
// course page. Who may watch is checked separately for each video: see lib/access.ts.
export function generateStaticParams() {
  return []
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const course = await getPublishedCourse((await params).slug)
  return {
    title: course ? `${course.title} | Learn4Skill Academy` : undefined,
    // The course page is the one search engines should show.
    robots: { index: false },
  }
}

export default async function LearnPage({ params }: Props) {
  const { slug } = await params
  const course = await getPublishedCourse(slug)
  if (!course || course.comingSoon) notFound()

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 font-sans text-slate-800 selection:bg-emerald-500 selection:text-white">
      <Header />
      <main className="flex-1">
        {/* The lesson number is read from the address in the browser. */}
        <Suspense
          fallback={
            <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
              <div className="aspect-video w-full rounded-xl bg-slate-900 lg:w-[calc(100%-384px)]" />
            </div>
          }
        >
          <Classroom
            slug={course.slug}
            title={course.title}
            price={course.price}
            sections={publicSections(course.sections)}
          />
        </Suspense>
      </main>
      <Footer />
    </div>
  )
}
