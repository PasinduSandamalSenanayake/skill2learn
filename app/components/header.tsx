import Form from 'next/form'
import Link from 'next/link'
import { readStore } from '@/lib/store'
import Icon from './icons'
import Logo from './logo'
import Menu from './menu'

const LINKS = [
  { href: '/courses', label: 'Our Courses' },
  { href: '#', label: 'Pages' },
  { href: '/tools', label: 'Tools' },
  { href: '#', label: 'Blog' },
]

const menuLink =
  'block rounded-lg px-3 py-2.5 text-sm text-slate-700 transition-colors hover:bg-emerald-50 hover:text-emerald-700'

/** The bar at the top of every public page. `query` is what was searched for. */
export default async function Header({ query = '' }: { query?: string }) {
  const { categories } = await readStore()

  const categoryLinks = (
    <>
      <Link href="/courses" className={`${menuLink} font-semibold`}>
        All courses
      </Link>
      {categories.map((category) => (
        <Link key={category.id} href={`/courses?category=${category.id}`} className={menuLink}>
          {category.name}
        </Link>
      ))}
    </>
  )

  return (
    <header className="relative z-30 border-b border-emerald-100 bg-white shadow-sm">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3 sm:px-6 xl:gap-x-5">
        {/* Phones and tablets: everything behind one button */}
        <Menu
          button={<Icon name="menu" className="h-6 w-6" />}
          buttonLabel="Menu"
          buttonClass="flex h-10 w-10 items-center justify-center rounded-lg text-slate-900 hover:bg-emerald-50"
          className="-ml-2 xl:hidden"
          panelClass="inset-x-0 top-full p-3"
        >
          <nav aria-label="Main" className="grid gap-x-6 sm:grid-cols-2">
            <div>
              <p className="px-3 py-2 text-sm font-bold text-slate-900">Explore</p>
              {categoryLinks}
            </div>
            <div className="mt-2 border-t border-slate-200 pt-2 sm:mt-0 sm:border-0 sm:pt-0">
              {LINKS.filter(({ href }) => href !== '/courses').map(({ href, label }) => (
                <Link key={label} href={href} className={menuLink}>
                  {label}
                </Link>
              ))}
              <Link href="/login" className={`${menuLink} sm:hidden`}>
                Log in
              </Link>
              <Link href="/login" className={`${menuLink} sm:hidden`}>
                Join Us
              </Link>
            </div>
          </nav>
        </Menu>

        <Link href="/" aria-label="Skill2Learn Academy home">
          <Logo className="text-xl sm:text-2xl" />
        </Link>

        <Menu
          button={
            <>
              Explore <Icon name="chevron" className="h-4 w-4" />
            </>
          }
          buttonClass="flex items-center gap-1 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
          className="relative hidden xl:block"
          panelClass="left-0 top-full mt-2 w-64 rounded-xl p-2"
        >
          {categoryLinks}
        </Menu>

        <Form
          action="/courses"
          role="search"
          className="order-last flex w-full items-center rounded-full border border-slate-300 bg-slate-50 transition-colors focus-within:border-emerald-500 focus-within:bg-white md:order-none md:w-auto md:flex-1"
        >
          <button
            type="submit"
            aria-label="Search"
            className="cursor-pointer rounded-full py-3 pl-4 pr-3 text-slate-600 hover:text-emerald-600"
          >
            <Icon name="search" />
          </button>
          {/* The key refills the box when a new search is opened. */}
          <input
            key={query}
            type="search"
            name="q"
            defaultValue={query}
            placeholder="Search Courses"
            aria-label="Search Courses"
            className="w-full min-w-0 rounded-full bg-transparent py-3 pr-5 text-sm text-slate-700 placeholder:text-slate-500 focus:outline-none"
          />
        </Form>

        <nav aria-label="Main" className="hidden items-center xl:flex">
          {LINKS.map(({ href, label }) => (
            <Link
              key={label}
              href={href}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-emerald-50 hover:text-emerald-700"
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto hidden items-center gap-2 sm:flex">
          <Link
            href="/login"
            className="rounded-lg border border-slate-900 px-4 py-2.5 text-sm font-bold text-slate-900 transition-colors hover:bg-emerald-50"
          >
            Log in
          </Link>
          <Link
            href="/login"
            className="rounded-lg border border-slate-900 bg-slate-900 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:border-emerald-600 hover:bg-emerald-600"
          >
            Join Us
          </Link>
        </div>
      </div>
    </header>
  )
}
