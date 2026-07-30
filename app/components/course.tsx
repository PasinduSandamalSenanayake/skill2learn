import Image from 'next/image'
import Link from 'next/link'

// Mock data to test the UI - replace with Supabase data later
const MOCK_COURSES = [
  {
    id: 1,
    title: 'Learn Python Programming for Machine Learning',
    rating: 4.5,
    reviews: 120,
    instructor: 'Sandamal Senanayake',
    avatar: '/profile.png',
    price: 'Free',
    image: '/free2.png'
  }
]

export default function CourseSection() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-20 font-sans">
      
      {/* 1. HEADER & SEARCH BAR ROW */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12">
        
        {/* Left: Titles */}
        <div>
          <div className="inline-block transform -rotate-2 rounded-full bg-emerald-500 px-4 py-1.5 text-xs font-semibold text-white tracking-wide shadow-sm mb-4">
            Our Course
          </div>
          <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-slate-900">
            Explore Our Course
          </h2>
        </div>

        {/* Right: Search Input */}
        <div className="flex items-center bg-white rounded-full p-2 shadow-sm border border-emerald-100 max-w-md w-full hover:shadow-md transition-shadow">
          <input 
            type="text" 
            placeholder="Search Courses" 
            className="flex-1 bg-transparent px-4 py-2 text-sm text-slate-700 focus:outline-none w-full"
          />
          <div className="h-6 w-px bg-emerald-100 mx-2"></div>
          
          <select className="bg-transparent px-2 py-2 text-sm text-slate-600 focus:outline-none appearance-none font-medium cursor-pointer hidden sm:block">
            <option>All Categories</option>
            <option>Web Development</option>
            <option>UI/UX Design</option>
          </select>
          
          <button className="h-10 w-10 flex items-center justify-center rounded-full bg-emerald-500 text-white hover:bg-emerald-600 transition-colors ml-2 shrink-0 shadow-sm">
            {/* Search SVG Icon */}
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
            </svg>
          </button>
        </div>
      </div>

      {/* 2. COURSE CARDS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {MOCK_COURSES.map((course) => (
          <Link href={`/courses/${course.id}`} key={course.id} className="group block">
            <div className="bg-white rounded-2xl p-4 shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07),0_10px_20px_-2px_rgba(0,0,0,0.04)] border border-emerald-50 transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-xl h-full flex flex-col">
              
              {/* Card Image */}
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl mb-4 bg-slate-100">
                <Image 
                  src={course.image} 
                  alt={course.title}
                  fill
                  sizes="(max-width: 800px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              {/* Rating */}
              <div className="flex items-center gap-1.5 text-sm text-slate-600 mb-3">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-amber-400">
                  <path fillRule="evenodd" d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.006 5.404.434c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.434 2.082-5.005Z" clipRule="evenodd" />
                </svg>
                <span className="font-medium">{course.rating}</span> 
                <span className="text-slate-400">({course.reviews})</span>
              </div>

              {/* Title */}
              <h3 className="font-bold text-slate-900 text-lg leading-snug mb-6 line-clamp-2 min-h-[3.5rem] group-hover:text-emerald-600 transition-colors">
                {course.title}
              </h3>

              {/* Card Footer (Pushes to bottom) */}
              <div className="mt-auto flex items-center justify-between border-t border-emerald-50 pt-4">
                {/* Instructor */}
                <div className="flex items-center gap-3">
                  <div className="relative h-8 w-8 rounded-full overflow-hidden bg-slate-200">
                    <Image 
                      src={course.avatar} 
                      alt={course.instructor}
                      fill
                      sizes="32px"
                      className="object-cover"
                    />
                  </div>
                  <span className="text-sm font-medium text-slate-700">{course.instructor}</span>
                </div>
                
                {/* Price */}
                <div className="text-lg font-black text-emerald-600">
                  {course.price}
                </div>
              </div>

            </div>
          </Link>
        ))}
      </div>

    </section>
  )
}