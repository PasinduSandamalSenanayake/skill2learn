// Sets the admin username and password. Run with: npm run admin:setup
// Only a hash of the password is stored, in .env.local (which git ignores).
import { randomBytes, scryptSync } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { createInterface } from 'node:readline'
import { Writable } from 'node:stream'

const ENV_FILE = '.env.local'
const MIN_PASSWORD = 10

let hideTyping = false
const output = new Writable({
  write(chunk, _encoding, done) {
    if (!hideTyping) process.stdout.write(chunk)
    done()
  },
})
const rl = createInterface({ input: process.stdin, output, terminal: true })
const lines = rl[Symbol.asyncIterator]()

async function ask(question, { hidden = false } = {}) {
  rl.setPrompt(question)
  rl.prompt()
  hideTyping = hidden
  const { value, done } = await lines.next()
  hideTyping = false
  if (hidden) process.stdout.write('\n')
  if (done) {
    console.log('\nCancelled. Nothing was changed.')
    process.exit(1)
  }
  return value
}

let username
while (true) {
  username = (await ask('Admin username: ')).trim()
  if (/^[A-Za-z0-9._@-]{3,50}$/.test(username)) break
  console.log('Use 3 to 50 letters, numbers, or . _ @ - with no spaces.')
}

let password
while (true) {
  password = await ask('Admin password (typing is hidden): ', { hidden: true })
  if (password.length < MIN_PASSWORD || password.length > 200) {
    console.log(`Use at least ${MIN_PASSWORD} characters.`)
    continue
  }
  if (password === (await ask('Type the password again: ', { hidden: true }))) break
  console.log('Those passwords are different. Try again.')
}
rl.close()

const salt = randomBytes(16).toString('hex')
const settings = {
  ADMIN_USERNAME: username,
  ADMIN_PASSWORD_HASH: `${salt}:${scryptSync(password, salt, 64).toString('hex')}`,
  // A new secret also logs out anyone signed in with the old password.
  ADMIN_SESSION_SECRET: randomBytes(32).toString('hex'),
}

const existing = existsSync(ENV_FILE) ? readFileSync(ENV_FILE, 'utf8').split(/\r?\n/) : []
const kept = existing.filter((line) => !Object.keys(settings).some((key) => line.startsWith(`${key}=`)))
while (kept.at(-1) === '') kept.pop()
const added = Object.entries(settings).map(([key, value]) => `${key}=${value}`)
writeFileSync(ENV_FILE, [...kept, ...added, ''].join('\n'))

console.log(`\nSaved to ${ENV_FILE}. Start the site with "npm run dev", then open http://localhost:3000/admin`)
