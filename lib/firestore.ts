import 'server-only'
import { cert, getApps, initializeApp } from 'firebase-admin/app'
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

export function database(): Firestore {
  if (!KEY) throw new NotConnectedError()
  const app =
    getApps()[0] ??
    initializeApp({ credential: cert(JSON.parse(Buffer.from(KEY, 'base64').toString('utf8'))) })
  // REST starts much faster than the default connection on hosts such as Vercel.
  return initializeFirestore(app, { preferRest: true })
}
