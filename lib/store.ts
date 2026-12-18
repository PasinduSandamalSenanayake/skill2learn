import 'server-only'
import { randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { cache } from 'react'
import type { DocumentData, QuerySnapshot, Transaction } from 'firebase-admin/firestore'
import type { Category, Course } from './courses'
import { database, isConnected } from './firestore'

// Firestore holds three collections: "categories" and "courses" have one document for each
// item, and "images" has one for each uploaded picture. Firebase's own file storage needs
// its paid plan. This is the only file that knows where pictures are kept, so moving them
// elsewhere later means changing saveImage, readImage and deleteImage.

export type Store = { categories: Category[]; courses: Course[] }

function items<T>(snapshot: QuerySnapshot<DocumentData>) {
  return snapshot.docs.map((document) => {
    const { createdAt = 0, ...fields } = document.data()
    return { createdAt: Number(createdAt), item: { ...fields, id: document.id } as T }
  })
}

/** Categories keep the order they were added in. Courses start with the newest. */
function toStore(categories: QuerySnapshot, courses: QuerySnapshot): Store {
  return {
    categories: items<Category>(categories)
      .sort((a, b) => a.createdAt - b.createdAt)
      .map(({ item }) => item),
    courses: items<Course>(courses)
      .sort((a, b) => b.createdAt - a.createdAt)
      .map(({ item }) => item),
  }
}

/** Until the database is connected, the site shows what was saved on this computer before. */
async function readLocalFile(): Promise<Store> {
  if (process.env.NODE_ENV === 'production') {
    // Stop here instead of putting an empty site online.
    throw new Error('FIREBASE_SERVICE_ACCOUNT is missing. The README explains how to add it.')
  }
  try {
    const file = path.join(/* turbopackIgnore: true */ process.cwd(), 'data', 'store.json')
    return JSON.parse(await readFile(file, 'utf8'))
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return { categories: [], courses: [] }
    throw error
  }
}

/** Several parts of a page ask for this, so cache() reads the database once for all of them. */
export const readStore = cache(async (): Promise<Store> => {
  if (!isConnected) return readLocalFile()
  const db = database()
  const [categories, courses] = await Promise.all([
    db.collection('categories').get(),
    db.collection('courses').get(),
  ])
  return toStore(categories, courses)
})

/** Firestore's error number for a lost connection. */
const UNAVAILABLE = 14

/**
 * Reads everything, lets `change` edit it, then saves only what is different. Firestore
 * runs `change` again if someone else saved in between, so it must not do anything else.
 */
export function updateStore<T>(change: (store: Store) => T): Promise<T> {
  const db = database()
  const read = (transaction: Transaction, name: string) =>
    transaction.get(db.collection(name)).catch((error) => {
      // Without a connection, Firestore would start over for almost a minute. It only does
      // that for its own errors, so passing on a plain one ends it here.
      if (error.code === UNAVAILABLE) throw new Error('Firestore can’t be reached.', { cause: error })
      throw error
    })

  return db.runTransaction(async (transaction) => {
    const before = toStore(
      await read(transaction, 'categories'),
      await read(transaction, 'courses')
    )
    const after = structuredClone(before)
    const result = change(after)

    for (const name of ['categories', 'courses'] as const) {
      const old = new Map<string, string>(before[name].map((item) => [item.id, JSON.stringify(item)]))
      for (const { id, ...fields } of after[name]) {
        const document = db.collection(name).doc(id)
        if (!old.has(id)) transaction.create(document, { ...fields, createdAt: Date.now() })
        else if (old.get(id) !== JSON.stringify({ ...fields, id })) transaction.update(document, fields)
        old.delete(id)
      }
      // Whatever is left was removed by `change`.
      for (const id of old.keys()) transaction.delete(db.collection(name).doc(id))
    }
    return result
  })
}

/** Courses that are ready come first, then the ones still being recorded. */
export async function getPublishedCourses() {
  const { courses } = await readStore()
  return courses
    .filter((course) => course.status === 'published')
    .sort((a, b) => Number(Boolean(a.comingSoon)) - Number(Boolean(b.comingSoon)))
}

export async function getPublishedCourse(slug: string) {
  const { courses, categories } = await readStore()
  const course = courses.find((item) => item.slug === slug && item.status === 'published')
  if (!course) return null
  const category = categories.find((item) => item.id === course.categoryId)?.name ?? ''
  return { ...course, category }
}

const IMAGE_TYPES = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' } as const
const IMAGE_NAME = /^[0-9a-f-]{36}\.(png|jpg|webp)$/

/** Checks the file's first bytes, because its name and type can be faked. */
export function imageExtension(bytes: Buffer): keyof typeof IMAGE_TYPES | null {
  if (bytes.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') return 'png'
  if (bytes.subarray(0, 3).toString('hex') === 'ffd8ff') return 'jpg'
  if (bytes.toString('latin1', 0, 4) === 'RIFF' && bytes.toString('latin1', 8, 12) === 'WEBP') {
    return 'webp'
  }
  return null
}

/** Saves an image and returns its address on the site. */
export async function saveImage(bytes: Buffer, extension: keyof typeof IMAGE_TYPES) {
  const name = `${randomUUID()}.${extension}`
  await database().collection('images').doc(name).create({ bytes, createdAt: Date.now() })
  return `/uploads/${name}`
}

export async function readImage(name: string) {
  const extension = IMAGE_NAME.exec(name)?.[1] as keyof typeof IMAGE_TYPES | undefined
  if (!extension || !isConnected) return null
  const bytes: Buffer | undefined = (await database().collection('images').doc(name).get()).get('bytes')
  return bytes ? { bytes, type: IMAGE_TYPES[extension] } : null
}

/** Deletes an uploaded image. Ignores images that ship with the site. */
export async function deleteImage(address: string) {
  const name = address.replace('/uploads/', '')
  if (!address.startsWith('/uploads/') || !IMAGE_NAME.test(name)) return
  try {
    await database().collection('images').doc(name).delete()
  } catch (error) {
    // The course is already saved, so a leftover image is not worth failing for.
    console.error(`Could not delete ${address}`, error)
  }
}
