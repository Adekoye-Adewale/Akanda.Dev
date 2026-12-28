import Script from 'next/script';
import { Home } from './_schema';
import MainLayout from '../components/mainLayoutHeader';
import SiteFooter from '@/components/siteFooter';
import './globals.css';

const siteURL = process.env.NEXT_PUBLIC_SITE_URL || 'https://akanda.dev';

export const metadata = {
    metadataBase: new URL(siteURL),
    title: {
        default: 'Adekoye Adewale (Akanda.Dev) — Senior Full-Stack Engineer & Platform Architect',
        template: '%s | Adekoye Adewale (Akanda.Dev)',
    },
    description:
        'Senior Full-Stack Software Engineer, Technical Lead & Platform Architect specializing in Security-First ERPs, Fintech Marketplaces, Multi-Brand Design Systems, Headless Storefronts, and Multi-LLM AI Automation.',
    authors: [{ name: 'Adekoye Adewale', url: siteURL }],
    creator: 'Adekoye Adewale',
    alternates: {
        canonical: '/',
    },
    openGraph: {
        title: 'Adekoye Adewale (Akanda.Dev) — Senior Full-Stack Engineer & Platform Architect',
        description:
            'Architecting security-first enterprise ERPs, fintech marketplaces, zero-dependency design systems, headless e-commerce, and multi-LLM AI automation.',
        siteName: 'Akanda.Dev',
        images: [
            {
                url: 'https://images.ctfassets.net/ago9pp4p48sn/25qMJOooHhY6LAWH1r4npa/63f73c409dc32c12f63ad7c8321aeb30/opengraph-image.png.png',
                width: 800,
                height: 400,
                alt: 'Adekoye Adewale — Akanda.Dev Profile Card',
            },
        ],
        type: 'website',
        url: siteURL,
        locale: 'en_NG',
    },
    twitter: {
        card: 'summary_large_image',
        site: '@adekoye_adewale',
        creator: '@adekoye_adewale',
        title: 'Adekoye Adewale (Akanda.Dev) — Senior Full-Stack Engineer & Platform Architect',
        description:
            'Architecting security-first enterprise ERPs, fintech marketplaces, design systems, and multi-LLM AI automation.',
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1,
        },
    },
    other: {
        pinterest: 'nopin',
    },
};

export const viewport = {
    themeColor: [
        { media: '(prefers-color-scheme: light)', color: '#9800BE' },
        { media: '(prefers-color-scheme: dark)', color: '#D7AD0D' },
    ],
};

export default function RootLayout({ children }) {
    const zohoCode = process.env.ZOHO_SIQ_URL;

    return (
        <html lang="en">
            <Script
                id="faq-schema"
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify(Home),
                }}
            />
            {zohoCode && (
                <>
                    <Script
                        id="zoho-chat"
                        dangerouslySetInnerHTML={{
                            __html: `
                                window.$zoho = window.$zoho || {};
                                $zoho.salesiq = $zoho.salesiq || { ready: function() {} };
                            `,
                        }}
                    />
                    <Script
                        id="zsiqscript"
                        src={`https://salesiq.zohopublic.com/widget?wc=${zohoCode}`}
                        defer
                    />
                </>
            )}
            <body>
                <MainLayout />
                {children}
                <SiteFooter />
            </body>
        </html>
    );
}
