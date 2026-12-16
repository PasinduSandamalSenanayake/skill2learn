import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Admin | Skill2Learn Academy',
  // Keeps the admin pages out of search results.
  robots: { index: false, follow: false },
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 [color-scheme:light]">
      {children}
    </div>
  )
}
