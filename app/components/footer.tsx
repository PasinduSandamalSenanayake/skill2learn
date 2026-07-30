import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="bg-emerald-50/90 pt-20 pb-12 font-sans border-t border-emerald-100/60">
      <div className="mx-auto max-w-7xl px-6">
        
        {/* TOP SECTION: 4 Columns */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8 mb-16">
          
          {/* COLUMN 1: Brand & Socials */}
          <div className="flex flex-col">
            {/* Brand Logo */}
            <div className="flex items-center gap-1 text-sm font-black tracking-tight text-slate-900 mb-6">
              SKILL2LEARN<span className="h-2 w-2 rounded-full bg-emerald-500 inline-block mt-0.5"></span>
              <span className=" flex items-center gap-1 text-sm font-black tracking-tight text-slate-900 ">Academy</span>
           
            </div>
            
            <p className="text-sm text-slate-600 leading-relaxed mb-8 pr-4">
              We're always in search for talented and motivated people. Don't be shy introduce yourself Subscribe to our newsletter.
            </p>

            <h4 className="text-base font-bold text-slate-900 mb-4">Social Media</h4>
            <div className="flex items-center gap-3">
              {/* X (Twitter) - Active state */}
              <Link href="#" className="w-10 h-10 rounded-full bg-emerald-500 text-white flex items-center justify-center hover:bg-emerald-600 transition-colors shadow-sm">
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 24.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </Link>
              {/* YouTube */}
              <Link href="#" className="w-10 h-10 rounded-full bg-white text-slate-600 flex items-center justify-center hover:text-emerald-600 hover:bg-emerald-50 border border-emerald-100 transition-colors shadow-sm">
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                  <path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z" />
                </svg>
              </Link>
              {/* Facebook */}
              <Link href="#" className="w-10 h-10 rounded-full bg-white text-slate-600 flex items-center justify-center hover:text-emerald-600 hover:bg-emerald-50 border border-emerald-100 transition-colors shadow-sm">
                <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                  <path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z" />
                </svg>
              </Link>
              {/* Web/Globe */}
              <Link href="#" className="w-10 h-10 rounded-full bg-white text-slate-600 flex items-center justify-center hover:text-emerald-600 hover:bg-emerald-50 border border-emerald-100 transition-colors shadow-sm">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 0 1 7.843 4.582M12 3a8.997 8.997 0 0 0-7.843 4.582m15.686 0A11.953 11.953 0 0 1 12 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0 1 21 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0 1 12 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 0 1 3 12c0-1.605.42-3.113 1.157-4.418" />
                </svg>
              </Link>
            </div>
          </div>

          {/* COLUMN 2: Company Info */}
          <div>
            <h4 className="text-lg font-bold text-slate-900 mb-6">Company Info</h4>
            <ul className="space-y-4 text-sm text-slate-600">
              <li>
                <Link href="/" className="hover:text-emerald-600 transition-colors flex items-center gap-2">
                  <span className="w-6 h-px bg-slate-900 inline-block"></span> Home
                </Link>
              </li>
              <li><Link href="/courses" className="hover:text-emerald-600 transition-colors block">Courses</Link></li>
              <li><Link href="#" className="hover:text-emerald-600 transition-colors block">Instructor</Link></li>
              <li><Link href="#" className="hover:text-emerald-600 transition-colors block">About SkillLearn</Link></li>
              <li><Link href="#" className="hover:text-emerald-600 transition-colors block">Become instructor</Link></li>
              <li><Link href="#" className="hover:text-emerald-600 transition-colors block">Contact Us</Link></li>
              <li><Link href="#" className="hover:text-emerald-600 transition-colors block">Faq</Link></li>
            </ul>
          </div>

          {/* COLUMN 3: Top Categories */}
          <div>
            <h4 className="text-lg font-bold text-slate-900 mb-6">Top Categories</h4>
            <ul className="space-y-4 text-sm text-slate-600">
              <li><Link href="#" className="hover:text-emerald-600 transition-colors block">Development</Link></li>
              <li><Link href="#" className="hover:text-emerald-600 transition-colors block">Design</Link></li>
              <li><Link href="#" className="hover:text-emerald-600 transition-colors block">Marketing</Link></li>
              <li><Link href="#" className="hover:text-emerald-600 transition-colors block">IT & Software</Link></li>
              <li><Link href="#" className="hover:text-emerald-600 transition-colors block">Health & Fitness</Link></li>
              <li><Link href="#" className="hover:text-emerald-600 transition-colors block">Math & Logic</Link></li>
              <li><Link href="#" className="hover:text-emerald-600 transition-colors block">Personal Development</Link></li>
            </ul>
          </div>

          {/* COLUMN 4: Contact & App Links */}
          <div>
            <h4 className="text-lg font-bold text-slate-900 mb-6">Download the LMS App</h4>
            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              Join us on this journey of discovery as we explore the latest trend
            </p>

            <div className="space-y-4 mb-8">
              {/* Address */}
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                    <path fillRule="evenodd" d="M11.54 22.351l.07.04.028.016a.76.76 0 00.723 0l.028-.015.071-.041a16.975 16.975 0 001.144-.742 19.58 19.58 0 002.683-2.282c1.944-1.99 3.963-4.98 3.963-8.827a8.25 8.25 0 00-16.5 0c0 3.846 2.02 6.837 3.963 8.827a19.58 19.58 0 002.682 2.282 16.975 16.975 0 001.145.742zM12 13.5a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                  </svg>
                </div>
                <span className="text-sm font-semibold text-slate-900">123 Galle Road, Colombo 03</span>
              </div>
              {/* Phone */}
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                    <path fillRule="evenodd" d="M1.5 4.5a3 3 0 013-3h1.372c.86 0 1.61.586 1.819 1.42l1.105 4.423a1.875 1.875 0 01-.694 1.955l-1.293.97c-.135.101-.164.249-.126.352a11.285 11.285 0 006.697 6.697c.103.038.25.009.352-.126l.97-1.293a1.875 1.875 0 011.955-.694l4.423 1.105c.834.209 1.42.959 1.42 1.82V19.5a3 3 0 01-3 3h-2.25C8.552 22.5 1.5 15.448 1.5 6.75V4.5z" clipRule="evenodd" />
                  </svg>
                </div>
                <span className="text-sm font-semibold text-slate-900">+94 77 123 4567</span>
              </div>
            </div>

           
          </div>
          
        </div>
      </div>
    </footer>
  )
}