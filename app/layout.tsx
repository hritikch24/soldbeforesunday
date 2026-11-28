import type { Metadata, Viewport } from 'next';
import './globals.css';
import Analytics from '@/components/Analytics';
import PageTracker from '@/components/PageTracker';
import CookieConsent from '@/components/CookieConsent';
import { SITE_NAME, SITE_URL, CONTACT_EMAIL, GSC_VERIFICATION } from '@/lib/config';
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#f5f5f2' };
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Custom homepages & landing pages | Sold Before Sunday', template: '%s | Sold Before Sunday' },
  description: 'Explore five live design demos. One custom homepage or landing page, a working enquiry flow and your source code. $500 for the first three confirmed projects; standard rate $750.',
  alternates: { canonical: '/' },
  openGraph: { type: 'website', url: SITE_URL, siteName: SITE_NAME, title: 'Your business idea. Beautifully online.', description: 'Five design directions. One custom page. Founding offer $500 for the first three confirmed projects; then $750.', locale: 'en_US' },
  twitter: { card: 'summary_large_image' },
  verification: GSC_VERIFICATION ? { google: GSC_VERIFICATION } : undefined,
  icons: { icon: '/favicon.svg' },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  const schema = { '@context': 'https://schema.org', '@type': 'ProfessionalService', name: SITE_NAME, url: SITE_URL, email: CONTACT_EMAIL, description: 'Custom homepage and landing-page design and development sprints.' };
  return <html lang="en"><body><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />{children}<CookieConsent /><Analytics /><PageTracker /></body></html>;
}
