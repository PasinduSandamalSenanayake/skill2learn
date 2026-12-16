import { redirect } from 'next/navigation'
import { isAdmin, isAdminConfigured } from '@/lib/admin-auth'
import { Logo } from '../ui'
import LoginForm from './login-form'

export default async function AdminLoginPage() {
  if (await isAdmin()) redirect('/admin')

  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <Logo />
        <h1 className="mb-6 mt-6 text-2xl font-bold text-slate-900">Log in</h1>
        {isAdminConfigured() ? (
          <LoginForm />
        ) : (
          <p className="text-sm leading-relaxed text-slate-600">
            There is no admin account yet. In the project folder, run{' '}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-900">
              npm run admin:setup
            </code>{' '}
            to choose a username and password, then reload this page.
          </p>
        )}
      </div>
    </main>
  )
}
