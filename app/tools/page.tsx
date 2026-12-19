import type { Metadata } from 'next'
import Link from 'next/link'
import Footer from '@/app/components/footer'
import Header from '@/app/components/header'
import Icon from '@/app/components/icons'
import { pageMetadata } from '@/lib/seo'

export const metadata: Metadata = pageMetadata({
  title: 'Free Career Tools',
  description:
    'Free online tools from Learn4Skill Academy: make an ATS friendly CV and learn new words from subtitle files. No account needed.',
  path: '/tools',
})

/** A CV page with a tick, drawn in the site's colours. */
const cvArtwork = (
  <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" className="h-full w-full bg-emerald-500">
    <circle cx="200" cy="130" r="150" fill="none" strokeWidth="2" className="stroke-emerald-300" />
    <rect x="236" y="22" width="150" height="150" rx="26" transform="rotate(45 311 97)" className="fill-blue-500" />
    <rect x="232" y="74" width="130" height="130" rx="22" transform="rotate(12 297 139)" className="fill-emerald-700" />
    <rect x="118" y="34" width="164" height="232" rx="10" className="fill-white" />
    <circle cx="148" cy="66" r="14" className="fill-emerald-200" />
    <rect x="172" y="55" width="84" height="9" rx="4.5" className="fill-slate-900" />
    <rect x="172" y="71" width="58" height="6" rx="3" className="fill-slate-300" />
    <rect x="136" y="98" width="46" height="7" rx="3.5" className="fill-emerald-500" />
    <path d="M136 117h128M136 129h128M136 141h92" strokeWidth="5" strokeLinecap="round" className="stroke-slate-200" />
    <rect x="136" y="160" width="60" height="7" rx="3.5" className="fill-emerald-500" />
    <path d="M136 179h128M136 191h110M136 203h122M136 215h78" strokeWidth="5" strokeLinecap="round" className="stroke-slate-200" />
    <circle cx="282" cy="186" r="30" className="fill-slate-900" />
    <path d="m269 187 9 9 17-19" fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className="stroke-emerald-400" />
  </svg>
)

/** A film scene whose subtitle has one word picked out, drawn in the site's colours. */
const subtitleArtwork = (
  <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" className="h-full w-full bg-slate-900">
    <circle cx="200" cy="120" r="150" fill="none" strokeWidth="2" className="stroke-slate-700" />
    <rect x="236" y="-24" width="150" height="150" rx="26" transform="rotate(45 311 51)" className="fill-blue-500" />
    <rect x="62" y="34" width="276" height="172" rx="14" className="fill-emerald-500" />
    <path d="M62 150 128 92l52 44 44-34 114 88v2a14 14 0 0 1-14 14H76a14 14 0 0 1-14-14Z" className="fill-emerald-700" />
    <circle cx="276" cy="74" r="16" className="fill-emerald-200" />
    <rect x="84" y="140" width="232" height="50" rx="10" className="fill-slate-900" />
    <path d="M104 157h40M222 157h74M130 175h132" strokeWidth="7" strokeLinecap="round" className="stroke-slate-400" />
    <rect x="156" y="147" width="54" height="20" rx="5" className="fill-emerald-300" />
    <path d="M166 157h34" strokeWidth="7" strokeLinecap="round" className="stroke-slate-900" />
    <path d="m217 185 22 24" strokeWidth="12" strokeLinecap="round" className="stroke-white" />
    <circle cx="186" cy="157" r="38" fill="none" strokeWidth="8" className="stroke-white" />
  </svg>
)

// Add a tool here and it gets its own box.
const TOOLS = [
  {
    href: '/tools/cv-maker',
    name: 'ATS friendly CV maker',
    description:
      'Fill in a form, watch your CV take shape, and download a PDF that hiring software can read.',
    labels: ['Free', 'No account', 'PDF download'],
    artwork: cvArtwork,
  },
  {
    href: '/tools/subtitle-word-finder',
    name: 'Subtitle Word Finder',
    description:
      'Open a film or show’s subtitle file, see every different word in it, and keep track of the ones you know.',
    labels: ['Free', 'No account', 'SRT and VTT'],
    artwork: subtitleArtwork,
  },
]

export default function ToolsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-emerald-50/90 text-slate-800 font-sans selection:bg-emerald-500 selection:text-white">
      <Header />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">Tools</h1>
        <p className="mb-6 mt-2 text-slate-600">Free tools to help you learn and find work.</p>

        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map(({ href, name, description, labels, artwork }) => (
            <li key={href} className="flex">
              <article className="group relative flex w-full flex-col rounded-xl border border-emerald-100 bg-white p-3 transition-colors hover:border-emerald-400">
                <div aria-hidden="true" className="mb-4 aspect-[5/3] overflow-hidden rounded-lg">
                  {artwork}
                </div>
                <h2 className="text-lg font-bold leading-snug text-slate-900 transition-colors group-hover:text-emerald-600">
                  {/* The ::after covers the box, so all of it can be clicked. */}
                  <Link
                    href={href}
                    className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-emerald-600"
                  >
                    {name}
                  </Link>
                </h2>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{description}</p>
                <ul className="mt-auto flex flex-wrap gap-1.5 pt-4">
                  {labels.map((label) => (
                    <li
                      key={label}
                      className="rounded bg-emerald-100 px-1.5 py-1 text-xs font-bold leading-none text-emerald-800"
                    >
                      {label}
                    </li>
                  ))}
                </ul>
                <p
                  aria-hidden="true"
                  className="mt-4 flex items-center gap-2 text-sm font-bold text-emerald-600"
                >
                  Open tool
                  <Icon
                    name="arrow"
                    className="h-4 w-4 transition-transform group-hover:translate-x-1"
                  />
                </p>
              </article>
            </li>
          ))}
        </ul>
      </main>

      <Footer />
    </div>
  )
}
