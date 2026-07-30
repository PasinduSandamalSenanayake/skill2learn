import Image from 'next/image'
import Link from 'next/link'

export default function LearnMeSection() {
  return (
    <section className="relative mx-auto max-w-7xl px-6 py-24 font-sans overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-8 items-center">
        
        {/* ========================================= */}
        {/* LEFT COLUMN: Visual Composition */}
        {/* ========================================= */}
        <div className="relative w-full max-w-md mx-auto lg:mx-0 lg:max-w-lg mt-10 lg:mt-0">
          
          {/* Main Arch Background & Image */}
          <div className="relative aspect-[4/5] w-full rounded-t-[12rem] rounded-b-3xl bg-emerald-100/60 overflow-hidden border border-emerald-50">
            <Image
              // Using a placeholder for the man in the suit
              src="https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=800&q=80"
              alt="Expert Instructor"
              fill
              unoptimized
              className="object-cover object-top"
            />
          </div>

          

          {/* Floating Image 1: Rectangle (Top Right) */}
          <div className="absolute -right-4 sm:-right-8 top-16 w-28 h-20 sm:w-36 sm:h-24 rounded-2xl overflow-hidden shadow-2xl border-4 border-white z-20">
            <Image 
              src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=400&q=80" 
              alt="Students collaborating"
              fill 
              unoptimized 
              className="object-cover" 
            />
          </div>

          {/* Floating Image 2: Circle (Bottom Right) */}
          <div className="absolute -right-2 sm:-right-6 bottom-24 w-20 h-20 sm:w-28 sm:h-28 rounded-full overflow-hidden shadow-2xl border-4 border-white z-20">
            <Image 
              src="https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?auto=format&fit=crop&w=400&q=80" 
              alt="Student with headphones"
              fill 
              unoptimized 
              className="object-cover" 
            />
          </div>

          

        </div>

        {/* ========================================= */}
        {/* RIGHT COLUMN: Text & Content */}
        {/* ========================================= */}
        <div className="flex flex-col items-start lg:pl-10">
          
          {/* Badge */}
          <div className="inline-block transform -rotate-2 rounded-full bg-emerald-500 px-4 py-1.5 text-xs font-semibold text-white tracking-wide shadow-sm mb-6">
            Why Us
          </div>

          {/* Heading */}
          <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-slate-900 leading-[1.15] mb-6">
            Growth Skill With <span className="text-emerald-500">Skill2Learn</span> Academy & Accelerate to your Better future
          </h2>

          {/* Paragraphs */}
          <div className="space-y-4 mb-10 text-slate-600 text-lg leading-relaxed font-normal">
            <p>
              Embrace the transformative journey of learning with SkillLearn. Knowledge becomes a catalyst for progress and innovation.
            </p>
            <p>
              Our dynamic educational platform offers you the tools and resources to propel yourself towards a brighter future. With expert guidance & a supportive community.
            </p>
          </div>

          {/* CTA Button */}
          <Link
            href="/courses"
            className="inline-flex items-center justify-center rounded-full bg-emerald-500 px-8 py-4 text-sm font-bold text-white shadow-lg shadow-emerald-500/30 hover:bg-emerald-600 hover:shadow-emerald-600/40 hover:-translate-y-0.5 transition-all duration-200"
          >
            Browse Course
          </Link>

        </div>
      </div>
    </section>
  )
}