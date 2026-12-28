/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'images.ctfassets.net',
            },
        ],
    },
    async redirects() {
        return [
            {
                source: '/about-akanda',
                destination: '/about-adekoye-adewale',
                permanent: true,
            },
            {
                source: '/about',
                destination: '/about-adekoye-adewale',
                permanent: true,
            },
            {
                source: '/projects',
                destination: '/website-development-projects',
                permanent: true,
            },
            {
                source: '/projects/:slug',
                destination: '/website-development-projects/:slug',
                permanent: true,
            },
            {
                source: '/contact',
                destination: '/contact-website-developer-in-lagos',
                permanent: true,
            },
        ];
    },
};

export default nextConfig;
