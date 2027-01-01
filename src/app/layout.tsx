import Script from 'next/script'
import ClientProviders from './components/ClientProviders'
import JsonLd from './components/JsonLd'
import poppins from 'src/fonts'

// Load order matters: Bootstrap first, globals.css last so our overrides always win.
import 'bootstrap-icons/font/bootstrap-icons.css'
import 'bootstrap/dist/css/bootstrap.min.css'
import '../../styles/globals.css'

const BASE_URL = process.env.NEXT_PUBLIC_WEB_URL || 'https://learntechww.com'

// --- Structured Data (module-level: defined once, not on every request) ---

const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Learntech Edu Solutions Pvt. Ltd.',
  alternateName: 'Learntech Edu Solutions',
  url: BASE_URL,
  logo: {
    '@type': 'ImageObject',
    url: `${BASE_URL}/images/icons/learntech-logo.png`,
  },
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: '1800 120 8696',
    contactType: 'customer service',
    contactOption: 'TollFree',
    areaServed: 'IN',
    availableLanguage: 'en',
  },
  sameAs: [
    'https://www.facebook.com/learntechedu',
    'https://www.linkedin.com/company/learntech-edu-solutions-pvt-ltd/',
    'https://www.instagram.com/learntechedus',
    'https://www.youtube.com/channel/UCZP40_ivVcdelNOVhmQFr7w',
  ],
}

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Learntech Edu Solutions',
  url: BASE_URL,
  potentialAction: {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: `${BASE_URL}/colleges?search={search_term_string}`,
    },
    'query-input': 'required name=search_term_string',
  },
}

// --- GTM snippet (string constant so it's not re-created on each render) ---

const GTM_SNIPPET = `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-MHML8KVC');`

const GTAG_INIT = `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','AW-990332405');`

// --- SEO Metadata ---

export const metadata = {
  metadataBase: new URL(BASE_URL),
  title: 'Study in India | Study Abroad | Learntech Edu Solutions',
  description:
    'Are you looking for Admission at Top College? Learntech Edu Solutions provides admission guidance to the students who look admission in India & Abroad.',
  robots: 'index, follow',
  verification: {
    google: '0FPYjVHuQ90pli3TNhTPqNrn8qeGsTmjdlJ6ihiV1BA',
    other: { 'facebook-domain-verification': ['4gc08bbhb4sf78dx8kyhfq8lwi96kh'] },
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    siteName: 'Learntech Edu Solutions',
    type: 'website',
    title: 'Study in India | Study Abroad | Learntech Edu Solutions',
    description:
      'Are you looking for Admission at Top College? Learntech Edu Solutions provides admission guidance to the students who look admission in India & Abroad.',
    images: [{ url: '/images/icons/learntech-logo.png', width: 1200, height: 630, alt: 'Learntech Edu Solutions' }],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@learntechww',
    title: 'Study in India | Study Abroad | Learntech Edu Solutions',
    description:
      'Are you looking for Admission at Top College? Learntech Edu Solutions provides admission guidance to the students who look admission in India & Abroad.',
    images: ['/images/icons/learntech-logo.png'],
  },
}

// --- Root Layout ---

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const isProd = process.env.NODE_ENV === 'production'

  return (
      <html lang="en" className={poppins.className} data-scroll-behavior="smooth">  
      <head>
        {/* Performance: early connection to API/image CDN */}
        <link rel="preconnect" href="https://newapi.learntechww.com" />
        <link rel="dns-prefetch" href="https://newapi.learntechww.com" />

        {/* Structured data */}
        <JsonLd id="schema-org" schema={organizationSchema} />
        <JsonLd id="schema-website" schema={websiteSchema} />
      </head>
      <body>
        {/* GTM noscript fallback — production only */}
        {isProd && (
          <noscript>
            <iframe
              src="https://www.googletagmanager.com/ns.html?id=GTM-MHML8KVC"
              height="0"
              width="0"
              style={{ display: 'none', visibility: 'hidden' }}
            />
          </noscript>
        )}

        <ClientProviders>{children}</ClientProviders>

        {/* Analytics — production only, deferred to avoid blocking main thread */}
        {isProd && (
          <>
            <Script
              id="gtm"
              strategy="lazyOnload"
              dangerouslySetInnerHTML={{ __html: GTM_SNIPPET }}
            />
            <Script
              id="gtag-src"
              src="https://www.googletagmanager.com/gtag/js?id=AW-990332405"
              strategy="lazyOnload"
            />
            <Script id="gtag-init" strategy="lazyOnload">
              {GTAG_INIT}
            </Script>
          </>
        )}
      </body>
    </html>
  )
}
