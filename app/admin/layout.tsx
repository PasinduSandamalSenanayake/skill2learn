import type { Metadata } from 'next'

export const metadata: Metadata = {
  // Shows as "Admin | Learn4Skill Academy" through the title template in app/layout.tsx.
  title: 'Admin',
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
