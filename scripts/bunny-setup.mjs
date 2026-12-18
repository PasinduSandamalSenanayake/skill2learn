// Connects the site to your Bunny Stream video library. Run with: npm run bunny:setup
// It saves the library's two keys in .env.local, which git ignores.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { createInterface } from 'node:readline/promises'

const ENV_FILE = '.env.local'
// The same number as in lib/bunny.ts.
const LIBRARY_ID = '846762'

function stop(message) {
  console.log(`\n${message}\nNothing was changed.`)
  process.exit(1)
}

const rl = createInterface({ input: process.stdin, output: process.stdout })

console.log('In Bunny, open Stream, then your Learn4Skill library, then API.\n')
const apiKey = (await rl.question('Copy the "API Key", paste it here, then press Enter: ')).trim()
if (!apiKey) stop('No key was pasted.')

console.log('\nChecking the key with Bunny…')
let response
try {
  response = await fetch(`https://video.bunnycdn.com/library/${LIBRARY_ID}/videos?itemsPerPage=1`, {
    headers: { AccessKey: apiKey, accept: 'application/json' },
  })
} catch {
  stop('Bunny couldn’t be reached. Check your internet connection.')
}
if (response.status === 401) {
  stop(`Bunny didn’t accept that key. Copy the API Key of library ${LIBRARY_ID}, not your account's key.`)
}
if (!response.ok) stop(`Bunny answered with error ${response.status}.`)
const { totalItems } = await response.json()
console.log(`It works. The library has ${totalItems} ${totalItems === 1 ? 'video' : 'videos'}.`)

console.log(
  '\nNow open Security in the same library. Turn on "Embed view token authentication",\n' +
    'then find the "Token authentication key".\n'
)
const tokenKey = (await rl.question('Copy that key, paste it here, then press Enter: ')).trim()
rl.close()
if (!tokenKey) stop('No key was pasted.')
if (tokenKey === apiKey) {
  stop('That is the API Key again. The token authentication key is a different one, under Security.')
}

const values = { BUNNY_STREAM_API_KEY: apiKey, BUNNY_STREAM_TOKEN_KEY: tokenKey }
const env = existsSync(ENV_FILE) ? readFileSync(ENV_FILE, 'utf8').split(/\r?\n/) : []
const kept = env.filter((line) => !Object.keys(values).some((name) => line.startsWith(`${name}=`)))
while (kept.at(-1) === '') kept.pop()
const added = Object.entries(values).map(([name, value]) => `${name}=${value}`)
writeFileSync(ENV_FILE, [...kept, ...added, ''].join('\n'))

console.log(`
Saved in ${ENV_FILE}. Restart the site to start using them.
For the live site, add both lines in Vercel too (Settings, then Environment Variables), then redeploy.`)
process.exit(0)
