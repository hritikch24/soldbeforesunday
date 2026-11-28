import type { Metadata } from 'next';
import { CedarDemo } from '@/components/DesignDemos';
export const metadata: Metadata = { title: 'Cedar Studio · Interactive interiors demo', description: 'An original fictional brand demo by Sold Before Sunday. Explore the design and choose it as the starting point for your custom page.', alternates: { canonical: '/demos/cedar' }, robots: { index: false, follow: true } };
export default function Page() { return <CedarDemo />; }
