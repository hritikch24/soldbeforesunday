import { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/config';
export default function sitemap(): MetadataRoute.Sitemap { return ['', '/contact', '/privacy', '/terms'].map(path => ({ url: SITE_URL+path, lastModified: new Date('2026-11-28'), priority: path ? 0.3 : 1 })); }
