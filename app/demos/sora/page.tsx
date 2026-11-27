import type { Metadata } from 'next';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import Script from 'next/script';
import './sora.css';
export const metadata: Metadata = { title: 'Sora Retreats · Interactive hospitality demo', description: 'Explore an original fictional retreat concept, change the light and try the stay planner.', alternates: { canonical: '/demos/sora' }, robots: { index: false, follow: true } };
const html = readFileSync(path.join(process.cwd(), 'content/sora.html'), 'utf8');
export default function SoraDemo() { return <><div dangerouslySetInnerHTML={{ __html: html }} /><Script src="/demos/sora.js" strategy="afterInteractive" /></>; }
