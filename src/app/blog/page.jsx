import { BlogArchive } from '@/components/pages/blogPageContent';

export const metadata = {
    title: 'Engineering Blog & Architecture Deep Dives',
    description:
        'Deep-dive articles on defense-in-depth security, zero-useEffect React 19 patterns, Next.js 16 architecture, fintech idempotency, design systems, and AI engineering by Adekoye Adewale.',
    alternates: {
        canonical: '/blog',
    },
};

export default function BlogPage() {
    return <BlogArchive />;
}
