import Link from 'next/link'
import Image from 'next/image'

import CourseSection from './components/course'

import LearnMeSection from './components/learnme'

import Footer from './components/footer'

export default function HomePage() {
  return (
    /* Line 6: Exact light green background match */
    <div className="min-h-screen bg-emerald-50/90 text-slate-800 font-sans selection:bg-emerald-500 selection:text-white">
      
      {/* 1. NAVBAR */}
      <header className="mx-auto max-w-7xl px-6 py-6 flex items-center justify-between">
        {/* Brand Logo */}
        <div className="flex items-center gap-1 text-2xl font-black tracking-tight text-slate-900">
          SKILL2LEARN<span className="mt-2 h-2 w-2 rounded-full bg-emerald-500 inline-block"></span>
          <span className="mt-1.5 text-sm text-emerald-500 font-semibold tracking-normal uppercase">academy</span>
        </div>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
          <Link href="/" className="text-emerald-600 font-semibold flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600"></span> Home
          </Link>
          <Link href="/courses" className="hover:text-emerald-600 transition-colors">Our Courses</Link>
          <Link href="#" className="hover:text-emerald-600 transition-colors">Pages</Link>
          <Link href="#" className="hover:text-emerald-600 transition-colors">Mentors</Link>
          <Link href="#" className="hover:text-emerald-600 transition-colors">Blog</Link>
        </nav>

        {/* Header CTA Buttons */}
        <div className="flex items-center gap-4">
          <Link 
            href="/login" 
            className="rounded-full bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-600 transition-all duration-200"
          >
            Join Us
          </Link>
        </div>
      </header>

      {/* 2. HERO SECTION */}
      <section className="relative mx-auto max-w-7xl px-6 pt-10 pb-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        
        {/* Left Column: Headline & Action */}
        <div className="lg:col-span-6 space-y-6 z-10">
          
          {/* Badge */}
          <div className="inline-block transform -rotate-2 rounded-full bg-emerald-100 border border-emerald-300/60 px-4 py-1.5 text-xs font-semibold text-emerald-800 tracking-wide shadow-sm">
            eLearning Platform
          </div>

          {/* Main Headline */}
          <h1 className="text-5xl sm:text-6xl font-black tracking-tight text-slate-900 leading-[1.1]">
            Smart Learning <br />
            Deeper & More <br />
            <span className="text-emerald-500 underline decoration-emerald-300 decoration-wavy underline-offset-8">
              -Amazing
            </span>
          </h1>

          {/* Description */}
          <p className="max-w-xl text-base text-slate-600 leading-relaxed font-normal">
            Master real-world tech, coding, and digital skills with step-by-step 
            structured paths. Designed to take you from complete beginner to career-ready professional.
          </p>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-5 pt-2">
            <Link
              href="/courses"
              className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-500/25 hover:bg-emerald-600 hover:shadow-emerald-600/35 transition-all duration-200 group"
            >
              Start Your Course
              <span className="group-hover:translate-x-1 group-hover:-translate-y-0.5 transition-transform">↗</span>
            </Link>
          </div>
        </div>

        {/* Right Column: Hero Visual Graphic */}
        <div className="lg:col-span-6 relative flex justify-center items-center">
          
          {/* Background Decorative Shapes */}
          {/* FIX 1: Removed -z-10 so they don't hide behind the page background */}
          <div className="absolute inset-0 flex justify-center items-center">
            {/* Concentric Circle Backdrops */}
            <div className="h-[380px] w-[380px] sm:h-[450px] sm:w-[450px] rounded-full border-2 border-emerald-300 animate-spin-slow"></div>
            <div className="absolute h-[280px] w-[280px] rounded-full border-2 border-emerald-400"></div>
          </div>

          {/* Geometric Accent Shapes */}
          {/* FIX 2: Removed -z-10. Adjusted 'right' positioning so they peek out more from behind the image */}
          <div className="absolute right-0 sm:-right-4 top-1/2 -translate-y-1/2 w-56 h-56 sm:w-64 sm:h-64 bg-blue-500/80 rounded-3xl rotate-45 shadow-lg shadow-emerald-500/20"></div>
          <div className="absolute right-12 sm:right-4 top-1/2 -translate-y-1/3 w-48 h-48 sm:w-56 sm:h-56 bg-emerald-700/90 rounded-3xl rotate-12 shadow-md"></div>

          {/* Floating UI Badges */}
          <div className="absolute left-4 top-1/4 rounded-2xl bg-white p-3 shadow-xl border-2 border-emerald-200 text-xl z-20 animate-bounce-slow">
            ✅
          </div>
          <div className="absolute right-8 top-12 rounded-2xl bg-white p-3 shadow-xl border-2 border-emerald-200 text-xl z-20">
            🚀
          </div>
          <div className="absolute top-4 left-1/2 h-4 w-4 rounded-full bg-emerald-500 shadow-sm"></div>

          {/* Student Image Wrapper */}
          {/* The z-10 here ensures the image stays neatly ON TOP of the blue/green squares */}
          <div className="relative z-10 max-w-md mx-auto">
            <div className="relative aspect-[4/5] w-[320px] sm:w-[380px] overflow-hidden rounded-b-full">
              <Image 
                src="/girl.png" 
                alt="Student holding books"
                fill
                priority
                unoptimized 
                className="object-cover object-top"
              />
            </div>
            {/* Soft Bottom Blend Effect matching the bg-emerald-50/10 page background */}
            <div className="absolute bottom-0 inset-x-0 h-16 bg-gradient-to-t from-emerald-50/10 via-emerald-50/10 to-transparent"></div>
          </div>

        </div>
      </section>

      {/* 3. MISSION STATEMENT BANNER */}
      <section className="mx-auto max-w-4xl px-6 text-center py-12 space-y-4 border-t border-emerald-200/60">
        <div className="inline-block transform rotate-1 rounded-full bg-emerald-500 px-5 py-1 text-xs font-semibold text-white tracking-wide shadow-sm">
          About Us
        </div>

        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-800 leading-relaxed">
          We are passionate about empowering learners <span className="text-emerald-600">Worldwide</span> with high-quality, 
          accessible & engaging education. Our mission is to offer a diverse range of courses.
        </h2>
      </section>

      {/* 4. COURSE SECTION */}
      <CourseSection />

      {/* 5. LEARN ME SECTION */}
      <LearnMeSection />

      {/* 6. FOOTER */}
      <Footer />
    </div>
  )
}

 