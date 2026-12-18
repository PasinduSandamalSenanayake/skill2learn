// Everything that talks to Firebase about student accounts. It is large, so it is only
// loaded in the browser with import(): see lib/student.ts and auth-dialog.tsx.

import { FirebaseError, initializeApp } from 'firebase/app'
import {
  connectAuthEmulator,
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  onIdTokenChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth'

// These values are meant to be public. They name the project but give no access to it.
const app = initializeApp({
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
})
const auth = getAuth(app)

// Tests on this computer can use Firebase's emulator instead of real accounts.
const emulator = process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR
if (emulator) connectAuthEmulator(auth, `http://${emulator}`, { disableWarnings: true })

export type Student = {
  name: string
  email: string
  /** False until they open the link in the confirmation email. */
  confirmed: boolean
}

function toStudent(user: User): Student {
  const email = user.email ?? ''
  return { name: user.displayName || email.split('@')[0], email, confirmed: user.emailVerified }
}

/** Calls back now, and again whenever the student logs in or out or confirms their email. */
export function watch(callback: (student: Student | null) => void) {
  onIdTokenChanged(auth, (user) => callback(user && toStudent(user)))
}

/**
 * Proves to the site's server who is logged in. `fresh` asks Firebase again first, for
 * example after the student has opened the link in the confirmation email.
 */
export async function idToken(fresh = false) {
  const user = auth.currentUser
  if (!user) return null
  const token = await user.getIdToken(fresh)
  // Only now, with the new token ready, tell the page that the email is confirmed. The
  // page then asks the server again, and that must not happen with the old token.
  if (fresh) await user.reload()
  return token
}

export async function signUp(name: string, email: string, password: string) {
  const { user } = await createUserWithEmailAndPassword(auth, email, password)
  // The account exists from here on, so a problem below must not look like a failed sign-up.
  await updateProfile(user, { displayName: name }).catch(() => {})
  await sendEmailVerification(user).catch(() => {})
  return toStudent(user)
}

export async function logIn(email: string, password: string) {
  return toStudent((await signInWithEmailAndPassword(auth, email, password)).user)
}

export async function logInWithGoogle() {
  return toStudent((await signInWithPopup(auth, new GoogleAuthProvider())).user)
}

export function logOut() {
  return signOut(auth)
}

export async function sendConfirmation() {
  if (auth.currentUser) await sendEmailVerification(auth.currentUser)
}

export async function sendPasswordReset(email: string) {
  try {
    await sendPasswordResetEmail(auth, email)
  } catch (error) {
    // Don't tell a stranger whether an email address has an account here.
    if (!(error instanceof FirebaseError && error.code === 'auth/user-not-found')) throw error
  }
}

const WRONG_LOGIN =
  'That email or password isn’t right. If you joined with Google, use “Continue with Google”.'

const MESSAGES: Record<string, string> = {
  'auth/invalid-credential': WRONG_LOGIN,
  'auth/user-not-found': WRONG_LOGIN,
  'auth/wrong-password': WRONG_LOGIN,
  'auth/email-already-in-use': 'There’s already an account with that email. Log in instead.',
  'auth/invalid-email': 'Check the email address and try again.',
  'auth/weak-password': 'Choose a stronger password.',
  'auth/password-does-not-meet-requirements': 'Choose a stronger password.',
  'auth/too-many-requests': 'Too many tries. Wait a few minutes, then try again.',
  'auth/network-request-failed': 'Couldn’t connect. Check your internet and try again.',
  'auth/user-disabled': 'This account has been turned off. Please contact us.',
  'auth/popup-blocked': 'Your browser blocked the Google window. Allow pop-ups, then try again.',
  // The student closed the Google window, so there is nothing to tell them.
  'auth/popup-closed-by-user': '',
  'auth/cancelled-popup-request': '',
}

/** Turns a Firebase error into words for the student. '' means there is nothing to say. */
export function explain(error: unknown) {
  if (error instanceof FirebaseError && error.code in MESSAGES) return MESSAGES[error.code]
  // For example a login method or web address that isn't switched on in Firebase.
  console.error(error)
  return 'Something went wrong. Please try again.'
}
