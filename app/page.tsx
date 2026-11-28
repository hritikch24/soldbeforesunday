import { readFileSync } from 'node:fs';
import path from 'node:path';
import Script from 'next/script';
import { readLaunchOffer } from '@/lib/offer';
export const dynamic = 'force-dynamic';
// Trusted, repository-owned markup, with current server-side availability.
const html = readFileSync(path.join(process.cwd(), 'content/home.html'), 'utf8');
export default async function Home() {
  const offer = await readLaunchOffer();
  const price = offer.priceUSD ? `$${offer.priceUSD}` : 'Check availability';
  const slots = offer.remainingSlots === null ? 'Checking founding-client availability' : offer.remainingSlots ? `${offer.remainingSlots} of 3 founding-client slots available` : 'Founding places filled · standard rate now applies';
  const weekly = offer.weeklyRemainingSlots === null ? 'Weekly availability to be confirmed' : `${offer.weeklyRemainingSlots} of 10 weekly places currently available`;
  const content = html.replaceAll('{{PRICE}}', price).replaceAll('{{SLOTS}}', slots).replaceAll('{{WEEKLY}}', weekly);
  const schema = offer.priceUSD ? { '@context': 'https://schema.org', '@type': 'Offer', name: 'One custom homepage or landing page', price: offer.priceUSD, priceCurrency: 'USD', url: 'https://www.soldbeforesunday.com', description: 'Up to six sections, one enquiry integration, one revision and source-code handover. Scope and date agreed before payment.' } : null;
  return <>{schema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />}<div dangerouslySetInnerHTML={{ __html: content }} /><Script src="/studio/app.js" strategy="afterInteractive" /></>;
}
