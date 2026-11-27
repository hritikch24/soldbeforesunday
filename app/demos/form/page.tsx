import type { Metadata } from 'next';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import Script from 'next/script';
import './form.css';
export const metadata: Metadata = { title: 'Form Audio · Interactive product demo', description: 'An original fictional audio brand. Explore speaker finishes and save a configuration.', alternates: { canonical: '/demos/form' }, robots: { index: false, follow: true } };
const html = readFileSync(path.join(process.cwd(), 'content/form.html'), 'utf8');
export default function FormDemo() { return <><div dangerouslySetInnerHTML={{ __html: html }} /><Script src="/demos/form.js" strategy="afterInteractive" /></>; }
