import Image from 'next/image'
import Link from 'next/link'

// FIX: Make the component async and type params as a Promise
export default async function CourseDetailsPage({ 
  params 
}: { 
  params: Promise<{ slug: string }> 
}) {
  // FIX: Await the params before using them
  const { slug } = await params;
  
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-emerald-500 selection:text-white pb-20">
      
      {/* 1. DARK HERO BANNER */}
      <div className="bg-slate-900 pt-12 pb-24 px-6">
        <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          {/* Left: Course Title & Meta */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center gap-2 text-emerald-400 text-sm font-semibold">
              <span>Web Development</span>
              <span>•</span>
              <span>Beginner to Advanced</span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white leading-tight">
              {/* FIX: Use the unwrapped 'slug' variable here */}
              Course Details for ID: {slug}
            </h1>
            
            <p className="text-lg text-slate-300 leading-relaxed max-w-2xl">
              Master modern web development by building a complete, production-ready Content Management System from scratch using Next.js, Tailwind CSS, and Supabase.
            </p>

            <div className="flex flex-wrap items-center gap-6 text-sm text-slate-400 pt-4">
              <div className="flex items-center gap-2">
                <span className="text-amber-400">★ 4.5</span>
                <span>(120 Reviews)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-full bg-slate-700 overflow-hidden relative">
                   <Image src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=100&h=100&q=80" alt="Instructor" fill unoptimized />
                </span>
                <span className="text-slate-200 font-medium">Saiful Talukdar</span>
              </div>
              <div className="flex items-center gap-2">
                <span>🌐 English</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. MAIN CONTENT & STICKY SIDEBAR */}
      <div className="mx-auto max-w-7xl px-6 -mt-12 grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
        
        {/* Left: Course Description & Syllabus */}
        <div className="lg:col-span-2 space-y-12 bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
          
          {/* What you'll learn */}
          <div>
            <h2 className="text-2xl font-bold text-slate-900 mb-6">What you'll learn</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {['Build a full-stack Next.js application', 'Integrate Supabase Auth & Database', 'Master Tailwind CSS styling', 'Deploy to Vercel with Webhooks'].map((item, i) => (
                <div key={i} className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-slate-600 text-sm">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Syllabus Accordion */}
          <div>
            <h2 className="text-2xl font-bold text-slate-900 mb-6">Course Content</h2>
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <div className="border-b border-slate-200">
                <div className="bg-slate-50 px-6 py-4 flex justify-between items-center cursor-pointer hover:bg-slate-100 transition">
                  <h3 className="font-semibold text-slate-800">Section 1: Introduction</h3>
                  <span className="text-sm text-slate-500">2 Lectures • 15 min</span>
                </div>
                <div className="px-6 py-4 space-y-3 bg-white">
                  <div className="flex justify-between items-center text-sm text-slate-600">
                    <div className="flex items-center gap-3">
                      <span className="text-emerald-500">▶</span> Welcome to the course
                    </div>
                    <span>05:20</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Sticky Pricing & Enrollment Card */}
        <div className="lg:col-span-1 lg:sticky lg:top-8 z-10">
          <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-200 overflow-hidden">
            
            {/* Course Preview Thumbnail */}
            <div className="relative aspect-video w-full bg-slate-800 group cursor-pointer">
              <Image 
                src="https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80" 
                alt="Course Preview" 
                fill 
                unoptimized
                className="object-cover opacity-90 group-hover:opacity-100 transition" 
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-16 bg-white/90 rounded-full flex items-center justify-center pl-1 group-hover:scale-110 transition-transform shadow-lg">
                  <span className="text-emerald-600 text-2xl">▶</span>
                </div>
              </div>
            </div>

            {/* Pricing Details */}
            <div className="p-6 space-y-6">
              <div className="text-4xl font-black text-slate-900">$49.69</div>
              
              <Link 
                href="/login" 
                className="block w-full text-center rounded-xl bg-emerald-500 py-4 text-base font-bold text-white shadow-lg shadow-emerald-500/25 hover:bg-emerald-600 hover:-translate-y-0.5 transition-all duration-200"
              >
                Enroll Now
              </Link>
              
              <p className="text-xs text-center text-slate-500">
                Full Lifetime Access • 30-Day Money-Back Guarantee
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}