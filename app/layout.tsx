import type { Metadata, Viewport } from 'next'
import { Inter, Space_Grotesk } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { ThemeProvider } from '@/components/theme-provider'
import { BackToTop } from '@/components/back-to-top'
import { AnalyticsTracker } from '@/components/analytics-tracker'
import { PageLoader } from '@/components/page-loader'
import { PwaRegister } from '@/components/pwa/pwa-register'
import { NetworkStatus } from '@/components/pwa/network-status'
import { PwaUpdatePrompt } from '@/components/pwa/pwa-update-prompt'
import { BottomNav } from '@/components/bottom-nav'
import { SITE_URL, absoluteUrl } from '@/lib/site'
import './globals.css'

const inter = Inter({ 
  subsets: ["latin"],
  variable: '--font-inter'
});

const spaceGrotesk = Space_Grotesk({ 
  subsets: ["latin"],
  variable: '--font-space-grotesk'
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Ezedin Mohammed | Full-Stack & Mobile App Developer',
    template: '%s | Ezedin Mohammed',
  },
  description: 'Ezedin Mohammed is a Software Engineer specializing in full-stack web and mobile application development using React, Next.js, React Native, Expo and Flutter.',
  keywords: [
    'Ezedin Mohammed',
    'Software Engineer',
    'Full-Stack Developer',
    'Mobile App Developer',
    'React Native Developer',
    'Expo Developer',
    'Flutter Developer',
    'Android Developer',
    'iOS Developer',
    'React',
    'Next.js',
    'TypeScript',
    'Node.js',
    'Portfolio',
    'Web Developer Ethiopia',
    'Kombolcha',
    'Addis Ababa',
  ],
  applicationName: 'Ezedin Mohammed',
  authors: [{ name: 'Ezedin Mohammed', url: SITE_URL }],
  creator: 'Ezedin Mohammed',
  publisher: 'Ezedin Mohammed',
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: 'Ezedin Mohammed | Software Engineer & Full-Stack Developer',
    description: 'Explore selected full-stack projects, interactive web applications, career journey, and technical insights by Ezedin Mohammed.',
    url: SITE_URL,
    siteName: 'Ezedin Mohammed',
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: 'Ezedin Mohammed Portfolio Cover',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Ezedin Mohammed | Software Engineer & Full-Stack Developer',
    description: 'Explore selected full-stack projects, interactive web applications, career journey, and technical insights by Ezedin Mohammed.',
    images: ['/opengraph-image'],
    creator: '@ezedinmoh',
  },
  verification: {
    google: 'UlRnEDKTyZXpHnPuIQTJn64LKDr4sZ8Tp3zPAZKJR-A',
    other: {
      'tiktok-developers-site-verification': '47ocCVKNoAos77AVlG62jRAmuEIgczqr',
    },
  },
  other: {
    'tiktok-developers-site-verification': '47ocCVKNoAos77AVlG62jRAmuEIgczqr',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: '/icons/apple-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Ezedin Moh',
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f0f4f8' },
    { media: '(prefers-color-scheme: dark)', color: '#1a1a2e' },
  ],
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const jsonLdProfilePage = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    dateCreated: "2024-01-01T00:00:00+03:00",
    dateModified: "2026-09-06T20:00:00+03:00",
    mainEntity: {
      "@type": "Person",
      name: "Ezedin Mohammed",
      alternateName: "ezedinmoh",
      description:
        "Software Engineer | Full-Stack & Mobile App Developer specializing in React, Next.js, React Native, Expo, and Flutter.",
      image: absoluteUrl("/icons/icon-512.png"),
      jobTitle: "Software Engineer | Full-Stack & Mobile App Developer",
      url: SITE_URL,
      address: {
        "@type": "PostalAddress",
        addressLocality: "Kombolcha",
        addressRegion: "Amhara",
        addressCountry: "ET",
      },
      sameAs: [
        "https://github.com/ezedinmoh",
        "https://www.linkedin.com/in/ezedinmoh",
        "https://x.com/ezedinmoh",
      ],
      knowsAbout: [
        "React",
        "Next.js",
        "TypeScript",
        "JavaScript",
        "React Native",
        "Expo",
        "Flutter",
        "Dart",
        "Node.js",
        "PostgreSQL",
        "Prisma",
        "Full-Stack Development",
        "Mobile App Development",
      ],
    },
  }

  const jsonLdWebSite = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Ezedin Mohammed",
    alternateName: ["Ezedin Moh", "ezedinmoh", "ezedinmoh.dev"],
    url: absoluteUrl("/"),
    description:
      "Explore selected full-stack projects, interactive web applications, career journey, and technical insights by Ezedin Mohammed.",
    author: {
      "@type": "Person",
      name: "Ezedin Mohammed",
      url: SITE_URL,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/projects?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  }

  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdProfilePage) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdWebSite) }}
        />
      </head>
      <body className={`${inter.variable} ${spaceGrotesk.variable} font-sans antialiased pb-28 lg:pb-0`}>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange={false}>
          {children}
          <PageLoader />
          <BackToTop />
          <BottomNav />
          <AnalyticsTracker />
          <PwaRegister />
          <NetworkStatus />
          <PwaUpdatePrompt />
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  )
}
