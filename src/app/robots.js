const siteURL = process.env.NEXT_PUBLIC_SITE_URL || 'https://akanda.dev';

export default function robots() {
    return {
        rules: [
            {
                userAgent: '*',
                allow: '/',
                disallow: ['/accounts'],
            },
        ],
        sitemap: `${siteURL}/sitemap.xml`,
    };
}
