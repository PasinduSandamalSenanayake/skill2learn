// Who is logged in, and which login popup is open. Shared by the header, the popup and
// the Enroll button.

import { useSyncExternalStore } from 'react'
import type { Student } from './firebase-auth'

export type AuthView = 'login' | 'signup' | 'reset' | 'confirm'
type State = { view: AuthView | null; student: Student | null }

const INITIAL: State = { view: null, student: null }
let state = INITIAL
const listeners = new Set<() => void>()

function update(change: Partial<State>) {
  state = { ...state, ...change }
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useStudent() {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => INITIAL
  )
}

/** Opens the popup, or closes it with null. */
export function showAuth(view: AuthView | null) {
  if (view !== state.view) update({ view })
}

/** Shows the student as logged in. New accounts are asked to confirm their email. */
export function loggedIn(student: Student) {
  // Don't bring the popup back if it was closed while the login was still going.
  update({ student, view: state.view && !student.confirmed ? 'confirm' : null })
}

/** False until the Firebase keys are added. The README explains how. */
export const canLogIn = Boolean(process.env.NEXT_PUBLIC_FIREBASE_API_KEY)

let watching = false

/** Finds out whether this visitor is already logged in. */
export async function watchStudent() {
  if (watching || !canLogIn) return
  watching = true
  try {
    const { watch } = await import('./firebase-auth')
    watch((student) => update({ student }))
  } catch {
    watching = false // Offline, for example. The next page tries again.
  }
}

export async function logOut() {
  const auth = await import('./firebase-auth')
  await auth.logOut()
}
