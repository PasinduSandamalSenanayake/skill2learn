'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function PanelNav() {
  const pathname = usePathname()
  const onCategories = pathname.startsWith('/admin/categories')
  const onStudents = pathname.startsWith('/admin/students')
  const links = [
    { href: '/admin', label: 'Courses', current: !onCategories && !onStudents },
    { href: '/admin/categories', label: 'Categories', current: onCategories },
    { href: '/admin/students', label: 'Students', current: onStudents },
  ]

  return (
    <nav aria-label="Admin" className="flex gap-1">
      {links.map(({ href, label, current }) => (
        <Link
          key={href}
          href={href}
          aria-current={current ? 'page' : undefined}
          className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
            current ? 'bg-emerald-50 text-emerald-800' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          {label}
        </Link>
      ))}
    </nav>
  )
}
