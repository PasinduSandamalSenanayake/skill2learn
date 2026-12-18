import Link from 'next/link'
import { readStore } from '@/lib/store'
import Icon from './icons'
import Logo from './logo'

const COMPANY = [
  { href: '/', label: 'Home' },
  { href: '/courses', label: 'Courses' },
  { href: '#', label: 'Instructor' },
  { href: '#', label: 'About Learn4Skill' },
]

const HELP = [
  { href: '#', label: 'Become instructor' },
  { href: '#', label: 'Contact Us' },
  { href: '#', label: 'Faq' },
]

const SOCIAL = [
  {
    label: 'X (Twitter)',
    path: 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z',
  },
  {
    label: 'YouTube',
    path: 'M19.615 3.184c-3.604-.246-11.631-.245-15.23 0-3.897.266-4.356 2.62-4.385 8.816.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0 3.897-.266 4.356-2.62 4.385-8.816-.029-6.185-.484-8.549-4.385-8.816zm-10.615 12.816v-8l8 3.993-8 4.007z',
  },
  {
    label: 'Facebook',
    path: 'M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z',
  },
]

const socialLink =
  'flex h-10 w-10 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-emerald-500 hover:text-white'

const heading = 'mb-4 text-sm font-bold text-slate-900'
const link = 'text-sm text-slate-600 transition-colors hover:text-emerald-600'

export default async function Footer() {
  const { categories } = await readStore()

  return (
    <footer className="border-t border-emerald-200 bg-emerald-50/90">

      {/* 1. CATEGORIES */}
      {categories.length > 0 && (
        <div className="border-b border-emerald-200 bg-emerald-100/60">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
            <h2 className="mb-5 font-bold text-slate-900">Top Categories</h2>
            <ul className="grid grid-cols-2 gap-x-8 gap-y-3 lg:grid-cols-4">
              {categories.map((category) => (
                <li key={category.id}>
                  <Link href={`/courses?category=${category.id}`} className={link}>
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* 2. LINKS & CONTACT */}
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-8 gap-y-10 px-4 py-10 sm:px-6 lg:grid-cols-4">
        <div>
          <h2 className={heading}>Company Info</h2>
          <ul className="space-y-3">
            {COMPANY.map(({ href, label }) => (
              <li key={label}>
                <Link href={href} className={link}>{label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className={heading}>Help & Teaching</h2>
          <ul className="space-y-3">
            {HELP.map(({ href, label }) => (
              <li key={label}>
                <Link href={href} className={link}>{label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="col-span-2 sm:col-span-1">
          <h2 className={heading}>Join us</h2>
          <p className="text-sm leading-relaxed text-slate-600">
            We&apos;re always in search for talented and motivated people. Don&apos;t be shy
            introduce yourself Subscribe to our newsletter.
          </p>
        </div>

        <div className="col-span-2 sm:col-span-1">
          <h2 className={heading}>Download the LMS App</h2>
          <p className="text-sm leading-relaxed text-slate-600">
            Join us on this journey of discovery as we explore the latest trend
          </p>
          <p className="mt-4 text-sm font-semibold text-slate-900">123 Galle Road, Colombo 03</p>
          <p className="mt-2 text-sm font-semibold text-slate-900">+94 77 123 4567</p>
        </div>
      </div>

      {/* 3. BOTTOM BAR */}
      <div className="border-t border-emerald-200">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-4 px-4 py-6 sm:px-6">
          <Logo className="text-xl" />
          <p className="text-sm text-slate-600">© {new Date().getFullYear()} Learn4Skill Academy</p>
          <ul className="flex items-center gap-2 sm:ml-auto">
            {SOCIAL.map(({ label, path }) => (
              <li key={label}>
                <Link href="#" aria-label={label} className={socialLink}>
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-4 w-4">
                    <path d={path} />
                  </svg>
                </Link>
              </li>
            ))}
            <li>
              <Link href="#" aria-label="Website" className={socialLink}>
                <Icon name="globe" />
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  )
}
