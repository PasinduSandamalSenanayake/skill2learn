import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { JsonLd, pageMetadata, SITE_DESCRIPTION, siteData } from '@/lib/seo'

import Header from './components/header'

import CategorySection from './components/categories'

import CourseSection from './components/course'

import LearnMeSection from './components/learnme'

import Footer from './components/footer'

export const metadata: Metadata = pageMetadata({ description: SITE_DESCRIPTION, path: '/' })

export default function HomePage() {
  return (
    <div className="min-h-screen bg-emerald-50/90 text-slate-800 font-sans selection:bg-emerald-500 selection:text-white">
      <JsonLd data={siteData()} />

      {/* 1. NAVBAR */}
      <Header />

      <main>
        {/* 2. HERO BANNER */}
        <section className="mx-auto max-w-7xl lg:px-6">
          <div className="relative overflow-hidden bg-emerald-500 lg:flex lg:h-[420px] lg:items-center">

            {/* Background shapes */}
            <div aria-hidden="true" className="absolute inset-x-0 top-0 h-72 lg:h-full">
              <div className="absolute left-1/2 top-1/2 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-emerald-300 lg:left-[72%] lg:h-[560px] lg:w-[560px]"></div>
              <div className="absolute left-1/2 top-1/2 h-[260px] w-[260px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-emerald-300 lg:left-[72%] lg:h-[380px] lg:w-[380px]"></div>
              <div className="absolute -right-10 top-10 h-48 w-48 rotate-45 rounded-3xl bg-blue-500/80 lg:-right-12 lg:top-12 lg:h-80 lg:w-80"></div>
              <div className="absolute right-4 top-28 h-40 w-40 rotate-12 rounded-3xl bg-emerald-700/90 lg:right-10 lg:top-36 lg:h-64 lg:w-64"></div>
            </div>

            {/* Student photo. It is taller than the banner, which crops it at the waist. */}
            <div className="relative h-72 lg:absolute lg:inset-0 lg:h-auto">
              <div className="absolute left-1/2 top-4 aspect-[3/2] h-[125%] -translate-x-[60%] lg:left-auto lg:-right-28 lg:h-[128%] xl:right-0 lg:translate-x-0">
                <Image
                  src="/girl.png"
                  alt="Student holding books"
                  fill
                  preload
                  sizes="(max-width: 1024px) 540px, 810px"
                  className="object-cover"
                />
              </div>
            </div>

            {/* Text card */}
            <div className="relative mx-4 -mt-8 mb-6 max-w-xl rounded-xl bg-white p-6 shadow-xl sm:mx-auto sm:p-8 lg:mx-0 lg:mb-0 lg:ml-14 lg:mt-0 lg:w-[400px]">
              <h1 className="text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl">
                Smart Learning Deeper & More <span className="text-emerald-500">Amazing</span>
              </h1>
              <p className="mt-3 leading-relaxed text-slate-600">
                Designed to take you from complete beginner to career-ready professional.
              </p>
              <Link
                href="/courses"
                className="mt-5 inline-flex rounded-lg bg-emerald-500 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-emerald-600"
              >
                Start Your Course
              </Link>
            </div>
          </div>
        </section>

        {/* 3. CATEGORIES */}
        <CategorySection />

        {/* 4. COURSE SECTION */}
        <CourseSection />

        {/* 5. LEARN ME SECTION */}
        <LearnMeSection />
      </main>

      {/* 6. FOOTER */}
      <Footer />
    </div>
  )
}
