import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { HOME_TITLE, SITE_DESCRIPTION, SITE_NAME } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// The defaults for every page. Public pages also set their own with pageMetadata() from lib/seo.
export const metadata: Metadata = {
  // Lets pages give short addresses such as /courses; they become full links on this domain.
  metadataBase: new URL(SITE_URL),
  // A page titled "Courses" shows as "Courses | Learn4Skill Academy".
  title: { default: HOME_TITLE, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: { type: "website", siteName: SITE_NAME, locale: "en_US", title: HOME_TITLE, description: SITE_DESCRIPTION },
  // A big picture when a link is shared on X. It uses the same title, text and picture as other sites.
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      {/* Browser extensions such as Grammarly add their own attributes to <body> before
          the page loads. This stops React from reporting that as an error. It only
          covers the body tag's own attributes, not anything inside it. */}
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
