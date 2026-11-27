import { readFileSync } from 'node:fs';
import path from 'node:path';
import Script from 'next/script';
// Trusted, repository-owned markup, prerendered at build time.
const html = readFileSync(path.join(process.cwd(), 'content/home.html'), 'utf8');
export default function Home() { return <><div dangerouslySetInnerHTML={{ __html: html }} /><Script src="/studio/app.js" strategy="afterInteractive" /></>; }
