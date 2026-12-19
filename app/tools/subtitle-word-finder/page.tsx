import type { Metadata } from 'next'
import Link from 'next/link'
import Footer from '@/app/components/footer'
import Header from '@/app/components/header'
import Icon from '@/app/components/icons'
import { pageMetadata } from '@/lib/seo'
import WordFinder from './WordFinder'

export const metadata: Metadata = pageMetadata({
  title: 'Subtitle Word Finder',
  description:
    'Find and learn the different words in a subtitle file. Free, no account, and your files stay in your browser.',
  path: '/tools/subtitle-word-finder',
})

export default function SubtitleWordFinderPage() {
  return (
    <div className="min-h-screen bg-emerald-50/90 text-slate-800 font-sans selection:bg-emerald-500 selection:text-white">
      <Header />

      <main>
        {/* The word finder starts with the same dark colour, so the two read as one band. */}
        <div className="bg-slate-900">
          <div className="mx-auto max-w-7xl px-4 pb-6 pt-8 sm:px-6 lg:pt-10">
            <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-2 text-sm font-bold text-emerald-400">
              <Link href="/tools" className="hover:text-emerald-300">Tools</Link>
              <Icon name="chevron" className="h-3.5 w-3.5 -rotate-90 text-white" />
              <span className="text-white">Subtitle Word Finder</span>
            </nav>
            <h1 className="text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
              Find and learn the words in your subtitles
            </h1>
            <p className="mt-3 text-lg leading-relaxed text-slate-300">
              Open a subtitle file to see every different word, how often it’s used and the line it
              comes from. It’s free, with no account.
            </p>
          </div>
        </div>

        <WordFinder />
        <noscript>
          <p className="mx-auto max-w-7xl px-4 pb-8 text-slate-600 sm:px-6">
            This word finder needs JavaScript. Turn it on in your browser settings and reload the page.
          </p>
        </noscript>
      </main>

      <Footer />
    </div>
  )
}
