import type { Metadata } from 'next';
import Home from '../page';

export const dynamic = 'force-dynamic';
// A fresh campaign URL lets social crawlers fetch this business-page offer
// without reusing the former property site's cached root-URL card.
export const metadata: Metadata = {
  title: { absolute: 'Custom homepages & landing pages | Sold Before Sunday' },
  description: 'Bring your business idea. Our studio helps with copy, design, development and launch of one custom page. Explore five live demos. First three confirmed projects $500 USD; standard rate $750.',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: 'https://www.soldbeforesunday.com/launch',
    title: 'Your business idea. Beautifully online.',
    description: 'One custom homepage or landing page. Copy, design, an enquiry form and launch. Five live demos. First three confirmed projects $500 USD; then $750.',
    images: [{ url: '/launch/opengraph-image', width: 1200, height: 630, alt: 'Sold Before Sunday — Custom homepages and landing pages' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Your business idea. Beautifully online.',
    description: 'One custom homepage or landing page. Explore five live demo directions. First three confirmed projects $500 USD; then $750.',
    images: ['/launch/opengraph-image'],
  },
};

export default Home;
