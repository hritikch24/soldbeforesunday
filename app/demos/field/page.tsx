import type { Metadata } from 'next';
import { FieldDemo } from '@/components/DesignDemos';
export const metadata: Metadata = { title: 'Field Advisory · Interactive consulting demo', description: 'An original fictional brand demo by Sold Before Sunday. Explore the design and choose it as the starting point for your custom page.', alternates: { canonical: '/demos/field' }, robots: { index: false, follow: true } };
export default function Page() { return <FieldDemo />; }
