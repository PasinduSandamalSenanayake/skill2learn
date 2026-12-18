'use client'

import { useState } from 'react'
import { initials } from '@/lib/courses'
import { logOut, showAuth, useStudent } from '@/lib/student'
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

/** Asks visitors to sign up first. Enrolling itself comes with the lesson pages. */
export function EnrollButton({ className }: { className: string }) {
  const { student } = useStudent()
  const [asked, setAsked] = useState(false)

  return (
    <>
      <button
        type="button"
        onClick={() => (student ? setAsked(true) : showAuth('signup'))}
        className={`cursor-pointer ${className}`}
      >
        Enroll Now
      </button>
      <div role="status">
        {asked && student && (
          <p className="mt-3 rounded-lg bg-emerald-100 px-3.5 py-2.5 text-sm text-emerald-900">
            You’re logged in. Enrolment isn’t open yet, so please check back soon.
          </p>
        )}
      </div>
    </>
  )
}
