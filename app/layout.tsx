import type { Metadata, Viewport } from 'next';
import './globals.css';
import Analytics from '@/components/Analytics';
import PageTracker from '@/components/PageTracker';
import CookieConsent from '@/components/CookieConsent';
import { SITE_NAME, SITE_URL, CONTACT_EMAIL, GSC_VERIFICATION } from '@/lib/config';
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#f5f5f2' };
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Your idea. Live by next Sunday. | Sold Before Sunday', template: '%s | Sold Before Sunday' },
  description: 'A focused $750 landing-page sprint. Custom design, one enquiry integration, a mobile-ready build and your source code. Send your brief before the Sunday intake closes.',
  alternates: { canonical: '/' },
  openGraph: { type: 'website', url: SITE_URL, siteName: SITE_NAME, title: 'Your idea. Live by next Sunday.', description: 'One clear offer. One distinctive landing page. A weekly $750 launch sprint.', locale: 'en_US' },
  twitter: { card: 'summary_large_image' },
  verification: GSC_VERIFICATION ? { google: GSC_VERIFICATION } : undefined,
  icons: { icon: '/favicon.svg' },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  const schema = { '@context': 'https://schema.org', '@type': 'ProfessionalService', name: SITE_NAME, url: SITE_URL, email: CONTACT_EMAIL, description: 'Fixed-scope landing-page design and development sprints.', hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Sunday landing-page sprint', itemListElement: [{ '@type': 'Offer', price: '750', priceCurrency: 'USD', itemOffered: { '@type': 'Service', name: 'One custom landing page with one enquiry integration' } }] } };
  return <html lang="en"><body><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />{children}<CookieConsent /><Analytics /><PageTracker /></body></html>;
}
