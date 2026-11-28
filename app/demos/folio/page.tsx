import type { Metadata } from 'next';
import { FolioDemo } from '@/components/DesignDemos';
export const metadata: Metadata = { title: 'Folio Works · Interactive creative portfolio demo', description: 'An original fictional brand demo by Sold Before Sunday. Explore the design and choose it as the starting point for your custom page.', alternates: { canonical: '/demos/folio' }, robots: { index: false, follow: true } };
export default function Page() { return <FolioDemo />; }
