import 'server-only'
import { cert, getApps, initializeApp, type App } from 'firebase-admin/app'
import { initializeFirestore, type Firestore } from 'firebase-admin/firestore'

// This key can read and change everything in the database, so it must only ever be used on
// the server. "npm run firebase:setup" adds it to .env.local.
const KEY = process.env.FIREBASE_SERVICE_ACCOUNT

export const isConnected = Boolean(KEY)

export class NotConnectedError extends Error {
  constructor() {
    super('The database isn’t connected yet. Run "npm run firebase:setup", then restart the site.')
  }
}

/** The same key also checks students' logins: see lib/access.ts. */
export function firebaseApp(): App {
  if (!KEY) throw new NotConnectedError()
  return (
    getApps()[0] ??
    initializeApp({ credential: cert(JSON.parse(Buffer.from(KEY, 'base64').toString('utf8'))) })
  )
}

export function database(): Firestore {
  // REST starts much faster than the default connection on hosts such as Vercel.
  return initializeFirestore(firebaseApp(), { preferRest: true })
}
