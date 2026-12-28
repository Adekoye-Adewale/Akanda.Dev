import { fetchContent, sanitizeSlug } from '@/app/api/contentful';

const siteURL = process.env.NEXT_PUBLIC_SITE_URL || 'https://akanda.dev';

export default async function sitemap() {
    const now = new Date().toISOString();

    const staticRoutes = [
        {
            url: `${siteURL}/`,
            lastModified: now,
            changeFrequency: 'weekly',
            priority: 1.0,
        },
        {
            url: `${siteURL}/website-development-projects`,
            lastModified: now,
            changeFrequency: 'weekly',
            priority: 0.9,
        },
        {
            url: `${siteURL}/blog`,
            lastModified: now,
            changeFrequency: 'weekly',
            priority: 0.9,
        },
        {
            url: `${siteURL}/about-adekoye-adewale`,
            lastModified: now,
            changeFrequency: 'monthly',
            priority: 0.85,
        },
        {
            url: `${siteURL}/contact-website-developer-in-lagos`,
            lastModified: now,
            changeFrequency: 'monthly',
            priority: 0.8,
        },
    ];

    const content = await fetchContent();
    const portfolioItems = content?.portfolio?.items || [];
    const blogItems = content?.blog?.items || [];

    const projectRoutes = portfolioItems
        .map((item) => {
            const slug =
                item.fields?.slug ||
                sanitizeSlug(encodeURIComponent(item.fields?.brandName || ''));
            if (!slug) return null;
            return {
                url: `${siteURL}/website-development-projects/${slug}`,
                lastModified: item.sys?.updatedAt || now,
                changeFrequency: 'monthly',
                priority: 0.7,
            };
        })
        .filter(Boolean);

    const blogRoutes = blogItems
        .map((item) => {
            const slug =
                item.fields?.slug ||
                sanitizeSlug(encodeURIComponent(item.fields?.title || ''));
            if (!slug) return null;
            return {
                url: `${siteURL}/blog/${slug}`,
                lastModified: item.sys?.updatedAt || now,
                changeFrequency: 'monthly',
                priority: 0.75,
            };
        })
        .filter(Boolean);

    return [...staticRoutes, ...projectRoutes, ...blogRoutes];
}
