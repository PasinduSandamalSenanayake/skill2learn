'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { formatPrice, initials } from '@/lib/courses'
import { buyMessage, whatsappLink } from '@/lib/site'
import { askServer, logOut, showAuth, useStudent } from '@/lib/student'
import Icon from './icons'
import Menu from './menu'

/** The right end of the header: "Log in" and "Join Us", or the student's own menu. */
export default function Account() {
  const { student } = useStudent()

  if (!student) {
    return (
      <div className="ml-auto hidden items-center gap-2 sm:flex">
        <button
          type="button"
          onClick={() => showAuth('login')}
          className="cursor-pointer rounded-lg border border-slate-900 px-4 py-2.5 text-sm font-bold text-slate-900 transition-colors hover:bg-emerald-50"
        >
          Log in
        </button>
        <button
          type="button"
          onClick={() => showAuth('signup')}
          className="cursor-pointer rounded-lg border border-slate-900 bg-slate-900 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:border-emerald-600 hover:bg-emerald-600"
        >
          Join Us
        </button>
      </div>
    )
  }

  return (
    <Menu
      button={
        <>
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 text-sm font-bold text-white">
            {initials(student.name)}
          </span>
          <Icon name="chevron" className="hidden h-4 w-4 text-slate-600 sm:block" />
        </>
      }
      buttonLabel="Your account"
      buttonClass="flex items-center gap-1.5 rounded-full"
      className="relative ml-auto"
      panelClass="right-0 top-full mt-2 w-64 rounded-xl p-2"
    >
      <div className="mb-1 border-b border-slate-200 px-3 pb-3 pt-2 [overflow-wrap:anywhere]">
        <p className="text-sm font-bold text-slate-900">{student.name}</p>
        <p className="text-sm text-slate-600">{student.email}</p>
      </div>
      <button
        type="button"
        onClick={logOut}
        className="w-full cursor-pointer rounded-lg px-3 py-2.5 text-left text-sm text-slate-700 transition-colors hover:bg-emerald-50 hover:text-emerald-700"
      >
        Log out
      </button>
    </Menu>
  )
}

/** The same two buttons for the phone menu, where the header has no room for them. */
export function AccountMenuItems({ className }: { className: string }) {
  const { student } = useStudent()
  if (student) return null
  const buttonClass = `${className} w-full cursor-pointer text-left sm:hidden`

  return (
    <>
      <button type="button" onClick={() => showAuth('login')} className={buttonClass}>
        Log in
      </button>
      <button type="button" onClick={() => showAuth('signup')} className={buttonClass}>
        Join Us
      </button>
    </>
  )
}

/**
 * The main button on a course page. A free course opens with one click. A paid one is
 * bought on WhatsApp, and then the admin opens it for the student's email.
 */
export function EnrollButton({
  slug,
  title,
  price,
  className,
}: {
  slug: string
  title: string
  /** What students pay now, after any discount. */
  price: number
  className: string
}) {
  const { student } = useStudent()
  const router = useRouter()
  const email = student?.email
  const [answer, setAnswer] = useState<{ email: string; enrolled: boolean } | null>(null)
  // A free course opens by itself once someone who clicked while logged out has logged in.
  const [waiting, setWaiting] = useState(false)
  const classroom = `/courses/${slug}/learn`
  const enrolled = email !== undefined && answer?.email === email && answer.enrolled

  useEffect(() => {
    if (!email) return
    let current = true
    askServer<{ enrolled: boolean }>('/api/enrolled', { slug })
      .then(({ enrolled }) => {
        if (current) setAnswer({ email, enrolled })
      })
      .catch(() => {}) // The button works without knowing.
    return () => {
      current = false
    }
  }, [email, slug])

  useEffect(() => {
    if (waiting && email && price === 0) router.push(classroom)
  }, [waiting, email, price, router, classroom])

  function signUpFirst() {
    setWaiting(true)
    showAuth('signup')
  }

  if (enrolled) {
    return (
      <Link href={classroom} className={className}>
        Go to course
      </Link>
    )
  }

  if (price === 0) {
    return (
      <button
        type="button"
        onClick={() => (email ? router.push(classroom) : signUpFirst())}
        className={`cursor-pointer ${className}`}
      >
        Enroll Now
      </button>
    )
  }

  if (!email) {
    return (
      <>
        <button type="button" onClick={signUpFirst} className={`cursor-pointer ${className}`}>
          Buy Now
        </button>
        <p className="mt-3 text-sm text-slate-600">
          Join or log in first. You’ll pay by bank transfer, and we’ll open the course for your
          account.
        </p>
      </>
    )
  }

  const link = whatsappLink(buyMessage(title, formatPrice(price), email))
  return (
    <>
      {link ? (
        <a href={link} target="_blank" rel="noopener noreferrer" className={className}>
          Buy on WhatsApp
        </a>
      ) : (
        <p className="mt-5 rounded-lg bg-slate-100 py-3.5 text-center font-bold text-slate-600">
          Buying opens soon
        </p>
      )}
      <p className="mt-3 text-sm text-slate-600 [overflow-wrap:anywhere]">
        Message us to pay by bank transfer. Once it’s paid, we’ll open the course for{' '}
        <span className="font-semibold text-slate-900">{email}</span>.
      </p>
    </>
  )
}
