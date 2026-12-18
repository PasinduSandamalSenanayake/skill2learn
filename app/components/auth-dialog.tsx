'use client'

import Image from 'next/image'
import { useEffect, useId, useRef, useState } from 'react'
import { canLogIn, loggedIn, showAuth, useStudent, watchStudent, type AuthView } from '@/lib/student'
import Logo from './logo'

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-900 transition-colors focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/25'
const primaryButton =
  'w-full cursor-pointer rounded-lg bg-emerald-500 px-5 py-3 font-bold text-white transition-colors hover:bg-emerald-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-default disabled:opacity-60'
const outlineButton =
  'flex w-full cursor-pointer items-center justify-center gap-3 rounded-lg border border-slate-300 bg-white px-3 py-3 font-bold text-slate-900 transition-colors hover:border-slate-900 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-default disabled:opacity-60'
const linkButton =
  'cursor-pointer rounded font-bold text-emerald-700 underline underline-offset-4 hover:text-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 disabled:cursor-default disabled:opacity-60'

const NOT_READY =
  process.env.NODE_ENV === 'development'
    ? 'Login needs your Firebase keys. The README explains how to add them to .env.local.'
    : 'Login isn’t available yet. Please try again soon.'

const TEXT = {
  login: { title: 'Welcome back', intro: 'Log in to continue learning.', submit: 'Log in', busy: 'Logging in…' },
  signup: {
    title: 'Create your account',
    intro: 'Join Learn4Skill Academy and start learning.',
    submit: 'Create account',
    busy: 'Creating your account…',
  },
  reset: {
    title: 'Reset your password',
    intro: 'Enter your email and we’ll send you a link to choose a new one.',
    submit: 'Send the link',
    busy: 'Sending…',
  },
}

/** The login and sign-up popup. The header includes it on every public page. */
export default function AuthDialog() {
  const { view } = useStudent()
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  // Kept here so it carries over from "Log in" to "Sign up" or "Forgot password?".
  const [email, setEmail] = useState('')
  const open = view !== null

  useEffect(() => {
    watchStudent()
  }, [])

  useEffect(() => {
    if (!open) return
    const element = dialog.current
    element?.showModal()
    // Keep the page behind still, without it jumping sideways when its scrollbar goes.
    const { style, clientWidth } = document.documentElement
    style.paddingRight = `${window.innerWidth - clientWidth}px`
    style.overflow = 'hidden'
    return () => {
      style.paddingRight = ''
      style.overflow = ''
      element?.close()
      showAuth(null) // The Back button leaves the page with the popup still open.
    }
  }, [open])

  useEffect(() => {
    if (!view) return
    // With a mouse, start in the first box. On a phone that would open the keyboard over the popup.
    const first = window.matchMedia('(hover: hover)').matches && dialog.current?.querySelector('input')
    const target = first || dialog.current?.querySelector('h2')
    target?.focus()
  }, [view])

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onClose={() => showAuth(null)}
      onMouseDown={(event) => {
        // Only the dark area around the popup belongs to the dialog itself.
        if (event.target === event.currentTarget) showAuth(null)
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md overflow-hidden rounded-2xl bg-white p-0 text-slate-800 shadow-2xl backdrop:bg-slate-900/60 md:max-w-3xl"
    >
      {view && (
        <div className="grid max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain md:grid-cols-[300px_minmax(0,1fr)]">
          <Picture />
          <div className="relative p-6 sm:p-10">
            <button
              type="button"
              aria-label="Close"
              onClick={() => showAuth(null)}
              className="absolute right-3 top-3 flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-emerald-50 hover:text-emerald-700 focus-visible:outline-2 focus-visible:outline-emerald-600"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 fill-none stroke-current stroke-2">
                <path strokeLinecap="round" d="m6 6 12 12M18 6 6 18" />
              </svg>
            </button>
            <Logo className="mb-6 text-lg" />
            {view === 'confirm' ? (
              <ConfirmEmail titleId={titleId} />
            ) : (
              // The key starts each form fresh, without the last one's error.
              <AuthForm key={view} view={view} titleId={titleId} email={email} setEmail={setEmail} />
            )}
          </div>
        </div>
      )}
    </dialog>
  )
}

/** The same shapes and student as the home page banner. Phones don't have room for it. */
function Picture() {
  return (
    <div aria-hidden="true" className="relative hidden overflow-hidden bg-emerald-500 md:block">
      <div className="absolute -right-28 top-1/2 h-[420px] w-[420px] -translate-y-1/2 rounded-full border-2 border-emerald-300"></div>
      <div className="absolute -right-10 top-1/2 h-[260px] w-[260px] -translate-y-1/2 rounded-full border-2 border-emerald-300"></div>
      <div className="absolute -right-20 bottom-40 h-56 w-56 rotate-45 rounded-3xl bg-blue-500/80"></div>
      <div className="absolute -right-14 bottom-6 h-48 w-48 rotate-12 rounded-3xl bg-emerald-700/90"></div>
      <p className="relative p-8 text-2xl font-bold leading-tight tracking-tight text-slate-900">
        Smart Learning Deeper & More Amazing
      </p>
      <div className="absolute bottom-0 left-1/2 aspect-[3/2] h-[68%] -translate-x-[58%]">
        <Image src="/girl.png" alt="" fill sizes="600px" className="object-cover object-top" />
      </div>
    </div>
  )
}

function Heading({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2
      id={id}
      tabIndex={-1}
      className="text-2xl font-bold leading-tight tracking-tight text-slate-900 focus:outline-none sm:text-3xl"
    >
      {children}
    </h2>
  )
}

type Firebase = typeof import('@/lib/firebase-auth')

/** Runs something that needs Firebase, and keeps track of the wait and any error. */
function useFirebase() {
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')

  async function run(name: string, action: (firebase: Firebase) => Promise<void>) {
    if (!canLogIn) return setError(NOT_READY)
    setBusy(name)
    setError('')
    let firebase: Firebase | undefined
    try {
      firebase = await import('@/lib/firebase-auth')
      await action(firebase)
    } catch (problem) {
      setError(
        firebase ? firebase.explain(problem) : 'Couldn’t connect. Check your internet and try again.'
      )
    } finally {
      setBusy('')
    }
  }

  return { busy, error, run }
}

function ErrorMessage({ children }: { children: string }) {
  return (
    <div role="alert">
      {children && <p className="rounded-lg bg-red-50 px-3.5 py-2.5 text-sm text-red-800">{children}</p>}
    </div>
  )
}

function AuthForm({
  view,
  titleId,
  email,
  setEmail,
}: {
  view: Exclude<AuthView, 'confirm'>
  titleId: string
  email: string
  setEmail: (email: string) => void
}) {
  const { busy, error, run } = useFirebase()
  const [showPassword, setShowPassword] = useState(false)
  const [sentTo, setSentTo] = useState('')
  const id = useId()
  const text = TEXT[view]

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const address = email.trim()
    const password = String(data.get('password'))
    run('form', async (firebase) => {
      if (view === 'reset') {
        await firebase.sendPasswordReset(address)
        setSentTo(address)
      } else if (view === 'signup') {
        loggedIn(await firebase.signUp(String(data.get('name')).trim(), address, password))
      } else {
        loggedIn(await firebase.logIn(address, password))
      }
    })
  }

  return (
    <>
      <Heading id={titleId}>{text.title}</Heading>
      <p className="mt-2 text-slate-600">{text.intro}</p>

      {view !== 'reset' && (
        <>
          <button
            type="button"
            disabled={busy !== ''}
            onClick={() => run('google', async (firebase) => loggedIn(await firebase.logInWithGoogle()))}
            className={`${outlineButton} mt-6`}
          >
            <GoogleMark />
            {busy === 'google' ? 'Waiting for Google…' : 'Continue with Google'}
          </button>
          <p className="my-5 flex items-center gap-3 text-sm text-slate-500 before:h-px before:flex-1 before:bg-slate-200 after:h-px after:flex-1 after:bg-slate-200">
            or use your email
          </p>
        </>
      )}

      <form onSubmit={submit} className={`space-y-4 ${view === 'reset' ? 'mt-6' : ''}`}>
        {view === 'signup' && (
          <div>
            <label htmlFor={`${id}-name`} className="mb-1.5 block text-sm font-bold text-slate-900">
              Full name
            </label>
            <input
              id={`${id}-name`}
              name="name"
              autoComplete="name"
              maxLength={80}
              pattern=".*\S.*"
              title="Enter your name"
              required
              className={inputClass}
            />
          </div>
        )}
        <div>
          <label htmlFor={`${id}-email`} className="mb-1.5 block text-sm font-bold text-slate-900">
            Email
          </label>
          <input
            id={`${id}-email`}
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            className={inputClass}
          />
        </div>
        {view !== 'reset' && (
          <div>
            <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
              <label htmlFor={`${id}-password`} className="font-bold text-slate-900">
                Password
              </label>
              {view === 'login' && (
                <button type="button" onClick={() => showAuth('reset')} className={linkButton}>
                  Forgot password?
                </button>
              )}
            </div>
            <div className="relative">
              <input
                id={`${id}-password`}
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete={view === 'signup' ? 'new-password' : 'current-password'}
                minLength={view === 'signup' ? 8 : undefined}
                aria-describedby={view === 'signup' ? `${id}-hint` : undefined}
                required
                className={`${inputClass} pr-16`}
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 cursor-pointer rounded-lg px-3.5 text-sm font-bold text-slate-600 hover:text-emerald-700 focus-visible:outline-2 focus-visible:outline-emerald-600"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            {view === 'signup' && (
              <p id={`${id}-hint`} className="mt-1.5 text-sm text-slate-600">
                Use 8 or more characters.
              </p>
            )}
          </div>
        )}

        <ErrorMessage>{error}</ErrorMessage>
        <div role="status">
          {sentTo && !error && (
            <p className="rounded-lg bg-emerald-100 px-3.5 py-2.5 text-sm text-emerald-900">
              If {sentTo} has an account, we’ve sent it a link. Check your spam folder too.
            </p>
          )}
        </div>

        <button type="submit" disabled={busy !== ''} className={primaryButton}>
          {busy === 'form' ? text.busy : text.submit}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        {view === 'login' && 'New here? '}
        {view === 'signup' && 'Already have an account? '}
        <button
          type="button"
          onClick={() => showAuth(view === 'login' ? 'signup' : 'login')}
          className={linkButton}
        >
          {view === 'login' && 'Create an account'}
          {view === 'signup' && 'Log in'}
          {view === 'reset' && 'Back to log in'}
        </button>
      </p>
    </>
  )
}

function ConfirmEmail({ titleId }: { titleId: string }) {
  const { student } = useStudent()
  const { busy, error, run } = useFirebase()
  const [sent, setSent] = useState(false)

  return (
    <>
      <Heading id={titleId}>Confirm your email</Heading>
      <p className="mt-2 leading-relaxed text-slate-600">
        You’re logged in. Now open the link we emailed to{' '}
        <span className="font-bold text-slate-900 [overflow-wrap:anywhere]">{student?.email}</span> to
        confirm it’s yours. Check your spam folder too.
      </p>
      <div className="mt-6 space-y-3">
        <ErrorMessage>{error}</ErrorMessage>
        <div role="status">
          {sent && !error && (
            <p className="rounded-lg bg-emerald-100 px-3.5 py-2.5 text-sm text-emerald-900">
              We’ve sent a new link.
            </p>
          )}
        </div>
        <button type="button" onClick={() => showAuth(null)} className={primaryButton}>
          Continue
        </button>
        <button
          type="button"
          disabled={busy !== ''}
          onClick={() =>
            run('resend', async (firebase) => {
              await firebase.sendConfirmation()
              setSent(true)
            })
          }
          className={outlineButton}
        >
          {busy ? 'Sending…' : 'Send the link again'}
        </button>
      </div>
    </>
  )
}

/** Google's own logo, in the colours its sign-in rules ask for. */
function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className="h-5 w-5 shrink-0">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  )
}
