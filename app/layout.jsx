import './globals.css';
import { Noto_Sans_Bengali, Plus_Jakarta_Sans } from 'next/font/google';
import { LanguageProvider } from '@/lib/LanguageContext';
import { SiteConfigProvider } from '@/lib/SiteConfigContext';

const notoSansBengali = Noto_Sans_Bengali({
  subsets: ['bengali'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-bangla',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-latin',
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://shebatravels.net';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Sheba Travels International — Umrah Packages, Custom Builder & Air Ticketing',
    template: '%s | Sheba Travels International',
  },
  description:
    'Plan your sacred Umrah journey from Bangladesh with Sheba Travels International. Compare curated Umrah packages, build a custom itinerary with live pricing, and book international flight tickets in Dhaka.',
  alternates: {
    canonical: '/',
  },
  icons: {
    icon: '/favicon.svg',
    shortcut: '/favicon.svg',
  },
  openGraph: {
    type: 'website',
    locale: 'bn_BD',
    alternateLocale: ['en_US'],
    url: SITE_URL,
    siteName: 'Sheba Travels International',
    title: 'Sheba Travels International — Umrah Packages, Custom Builder & Air Ticketing',
    description:
      'Curated Umrah packages, step-by-step custom package builder, and reliable air ticketing services from Dhaka, Bangladesh.',
    images: [
      {
        url: '/images/sheba-meta.png',
        width: 1903,
        height: 725,
        type: 'image/png',
        alt: 'Sheba Travels International — Umrah Packages & Air Ticketing',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sheba Travels International — Umrah Packages & Air Ticketing',
    description:
      'Compare Umrah packages, customize your Makkah & Madinah trip, and book flight tickets with Sheba Travels International.',
    images: ['/images/sheba-meta.png'],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="bn" className={`${notoSansBengali.variable} ${plusJakartaSans.variable}`}>
      <body>
        <LanguageProvider>
          <SiteConfigProvider>{children}</SiteConfigProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}