import type { Metadata } from 'next'
import Link from 'next/link'
import Footer from '@/app/components/footer'
import Header from '@/app/components/header'
import Icon from '@/app/components/icons'
import { pageMetadata } from '@/lib/seo'
import CvBuilder from './CvBuilder'

export const metadata: Metadata = pageMetadata({
  title: 'ATS Friendly CV Maker',
  description:
    'Make a clean, ATS friendly CV and download it as a PDF. Free, no account, and your details stay in your browser.',
  path: '/tools/cv-maker',
})

export default function CvMakerPage() {
  return (
    // The extra space at the bottom keeps the footer clear of the bar that phones show there.
    <div className="min-h-screen bg-emerald-50/90 text-slate-800 font-sans selection:bg-emerald-500 selection:text-white max-[900px]:pb-20">
      <Header />

      <main>
        <div className="bg-slate-900">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
            <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-2 text-sm font-bold text-emerald-400">
              <Link href="/tools" className="hover:text-emerald-300">Tools</Link>
              <Icon name="chevron" className="h-3.5 w-3.5 -rotate-90 text-white" />
              <span className="text-white">ATS friendly CV maker</span>
            </nav>
            <h1 className="text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
              Make a CV that hiring software can read
            </h1>
            <p className="mt-3 text-lg leading-relaxed text-slate-300">
              Fill in the form, watch your CV take shape, and download it as a PDF. It’s free, with no
              account.
            </p>
          </div>
        </div>

        <div className="cv-maker">
          <CvBuilder />
        </div>
        <noscript>
          <p className="mx-auto max-w-7xl px-4 pb-8 text-slate-600 sm:px-6">
            This CV maker needs JavaScript. Turn it on in your browser settings and reload the page.
          </p>
        </noscript>
      </main>

      <Footer />
    </div>
  )
}
