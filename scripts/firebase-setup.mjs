// Connects the site to your Firestore database. Run with: npm run firebase:setup
// It saves the key in .env.local (which git ignores), and copies the courses saved on this
// computer into the database if that is still empty.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { createInterface } from 'node:readline/promises'
import { cert, initializeApp } from 'firebase-admin/app'
import { initializeFirestore } from 'firebase-admin/firestore'

const ENV_FILE = '.env.local'
const LOCAL_COURSES = 'data/store.json'
const NAME = 'FIREBASE_SERVICE_ACCOUNT'

// Google's package prints a notice here that is meant for its own developers.
console.warn = () => {}

const describe = (categories, courses) =>
  `${categories} ${categories === 1 ? 'category' : 'categories'} and ${courses} ${courses === 1 ? 'course' : 'courses'}`

function stop(message) {
  console.log(`\n${message}\nNothing was changed.`)
  process.exit(1)
}

const env = existsSync(ENV_FILE) ? readFileSync(ENV_FILE, 'utf8').split(/\r?\n/) : []
const site = env
  .find((line) => line.startsWith('NEXT_PUBLIC_FIREBASE_PROJECT_ID='))
  ?.split('=')[1]
  .trim()
  .replace(/^["']|["']$/g, '')

let file = process.argv[2]
if (!file) {
  console.log(
    'In the Firebase console, open Project settings, then Service accounts, and choose\n' +
      '"Generate new private key". A file ending in .json is downloaded.\n'
  )
  const rl = createInterface({ input: process.stdin, output: process.stdout })
  file = await rl.question('Drag that file into this window, then press Enter: ')
  rl.close()
}
// Dragging a file into PowerShell can add quotes, and "& " in front of them.
file = file.trim().replace(/^& /, '').replace(/^["']|["']$/g, '')

let key
try {
  key = JSON.parse(readFileSync(file, 'utf8'))
} catch {
  stop('That file could not be read. Choose the .json file that Firebase downloaded.')
}
if (key?.type !== 'service_account' || !key.private_key || !key.client_email) {
  stop('That is not a Firebase private key. Use "Generate new private key" under Service accounts.')
}
if (site && key.project_id !== site) {
  stop(`That key is for the project "${key.project_id}", but the site's login uses "${site}".`)
}

console.log('\nConnecting to Firestore…')
const db = initializeFirestore(initializeApp({ credential: cert(key) }), { preferRest: true })
const categories = db.collection('categories')
const courses = db.collection('courses')
let counts
try {
  counts = (await Promise.all([categories.get(), courses.get()])).map(({ size }) => size)
} catch (error) {
  stop(
    error.code === 5
      ? 'This project has no Firestore database called "(default)". Create it in the Firebase console, under Firestore Database.'
      : `Could not open the database: ${error.message}`
  )
}

if (counts[0] + counts[1] === 0 && existsSync(LOCAL_COURSES)) {
  const local = JSON.parse(readFileSync(LOCAL_COURSES, 'utf8'))
  const batch = db.batch()
  // The site sorts by createdAt: categories from the oldest, courses from the newest.
  const now = Date.now()
  local.categories.forEach(({ id, ...category }, index) => {
    batch.create(categories.doc(id), { ...category, createdAt: now + index })
  })
  local.courses.forEach(({ id, ...course }, index) => {
    batch.create(courses.doc(id), { ...course, createdAt: now - index })
  })
  await batch.commit()
  console.log(`Copied ${describe(local.categories.length, local.courses.length)} into it.`)
} else {
  console.log(`It already has ${describe(...counts)}, which were left as they are.`)
}

const kept = env.filter((line) => !line.startsWith(`${NAME}=`))
while (kept.at(-1) === '') kept.pop()
// One line of plain letters and numbers, so it can also be pasted into a hosting service.
const value = Buffer.from(JSON.stringify(key)).toString('base64')
writeFileSync(ENV_FILE, [...kept, `${NAME}=${value}`, ''].join('\n'))

console.log(`
Connected. The key is saved in ${ENV_FILE}. Restart the site to start using the database.
Now delete the downloaded file: anyone who has it can change your database.`)
process.exit(0)
