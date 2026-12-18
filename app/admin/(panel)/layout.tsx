import Link from 'next/link'
import { requireAdmin } from '@/lib/admin-auth'
import { isConnected } from '@/lib/firestore'
import { logOut } from '../actions'
import { Logo, secondaryButton } from '../ui'
import PanelNav from './panel-nav'

// Layouts are not re-run when moving between pages, so each page below also
// calls requireAdmin() itself.
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin()

  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 gap-y-3 px-6 py-4">
          <Link href="/admin">
            <Logo />
          </Link>
          <PanelNav />
          <div className="ml-auto flex items-center gap-4">
            <Link href="/" className="text-sm font-medium text-slate-600 hover:text-emerald-700">
              View site
            </Link>
            <form action={logOut}>
              <button type="submit" className={secondaryButton}>
                Log out
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-10">
        {!isConnected && (
          <p className="mb-8 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-900">
            The database isn’t connected yet, so changes can’t be saved. In the project folder, run{' '}
            <code className="font-semibold">npm run firebase:setup</code>, then restart the site.
          </p>
        )}
        {children}
      </main>
    </>
  )
}
