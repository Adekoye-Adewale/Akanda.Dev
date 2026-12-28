import Script from 'next/script';
import AboutPageComponent from '@/components/aboutPage';

const siteURL = process.env.NEXT_PUBLIC_SITE_URL || 'https://akanda.dev';

export const metadata = {
    title: 'About Adekoye Adewale (Adisa / Akanda) | Biography, Roots & Profile',
    description:
        'Learn about Adekoye Adewale, widely known as Adisa and by his favorite name Akanda: a Yoruba technology leader with Ondo State roots, proud Omo Eko in Lagos, and E-Commerce Platform Manager serving 50+ global brands since 2019.',
    keywords: [
        'Adekoye Adewale',
        'Who is Adekoye Adewale',
        'Adekoye Adewale Adisa',
        'Akanda',
        'Akanda.Dev',
        'Adekoye Adewale Lagos',
        'Adekoye Adewale Ondo State',
        'Adekoye Adewale Majeurs Holdings',
        'Adekoye Adewale biography',
    ],
    alternates: {
        canonical: '/about-adekoye-adewale',
    },
    openGraph: {
        title: 'About Adekoye Adewale (Adisa / Akanda) | Biography & Profile',
        description:
            'Official biographical profile of Adekoye Adewale (widely known as Adisa; favorite name Akanda), a Yoruba technology leader, proud Omo Eko, and E-Commerce Platform Manager working globally from Lagos.',
        url: `${siteURL}/about-adekoye-adewale`,
        siteName: 'Akanda.Dev',
        type: 'profile',
        firstName: 'Adekoye',
        lastName: 'Adewale',
        username: 'adekoye_adewale',
        images: [
            {
                url: `${siteURL}/images/adekoye-adewale-profile.webp`,
                width: 800,
                height: 974,
                alt: 'Adekoye Adewale (Adisa / Akanda) Official Portrait',
            },
        ],
        locale: 'en_NG',
    },
    twitter: {
        card: 'summary_large_image',
        site: '@adekoye_adewale',
        creator: '@adekoye_adewale',
        title: 'About Adekoye Adewale (Adisa / Akanda) | Official Biography',
        description:
            'Get to know Adekoye Adewale (Adisa / Akanda): Yoruba roots in Ondo State, proud Omo Eko in Lagos, and technology leader focused on simplicity and mastering the basics to achieve great goals.',
    },
};

const profileSchema = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    '@id': `${siteURL}/about-adekoye-adewale#profilepage`,
    url: `${siteURL}/about-adekoye-adewale`,
    name: 'About Adekoye Adewale (Adisa / Akanda)',
    description:
        'Official biographical profile of Adekoye Adewale, widely known as Adisa and by his favorite name Akanda, a Nigerian Yoruba technology leader with paternal roots in Ondo State and a proud Omo Eko based in Lagos, Nigeria.',
    dateCreated: '2024-04-20',
    dateModified: '2026-12-28',
    mainEntity: {
        '@type': 'Person',
        '@id': `${siteURL}/#adekoye-adewale`,
        name: 'Adekoye Adewale',
        givenName: 'Adekoye',
        familyName: 'Adewale',
        alternateName: ['Adisa', 'Akanda', 'Akanda.Dev'],
        description:
            'Adekoye Adewale is widely known as Adisa, while his favorite name is Akanda. A Yoruba technology leader and E-Commerce Platform Manager whose father hails from Ondo State, he is a proud Omo Eko based in Lagos, Nigeria. Guided by a philosophy of simplicity and the belief that there is nothing extraordinary without mastering the ordinary basics, he has partnered with over 50 organizations across Africa, the United Kingdom, and the United States since 2019.',
        url: siteURL,
        mainEntityOfPage: `${siteURL}/about-adekoye-adewale`,
        image: `${siteURL}/images/adekoye-adewale-profile.webp`,
        email: 'mailto:info@akanda.dev',
        nationality: {
            '@type': 'Country',
            name: 'Nigeria',
        },
        homeLocation: {
            '@type': 'Place',
            name: 'Lagos, Nigeria',
            address: {
                '@type': 'PostalAddress',
                addressLocality: 'Lagos',
                addressRegion: 'Lagos State',
                addressCountry: 'NG',
            },
        },
        jobTitle: 'Lead Software Engineer & E-Commerce Platform Manager',
        worksFor: {
            '@type': 'Organization',
            name: 'Majeurs Holdings',
            url: 'https://majeurs.com',
        },
        founder: {
            '@type': 'Organization',
            name: 'Akanda.Dev',
            url: siteURL,
        },
        knowsAbout: [
            'Digital Product Strategy',
            'E-Commerce Operations & Retail Growth',
            'Enterprise Digital Transformation',
            'Search Visibility & Brand Growth',
            'Technical & Product Leadership',
            'Design Systems & Multi-Brand Operations',
            'AI-Assisted Business Workflows',
        ],
        sameAs: [
            siteURL,
            'https://www.linkedin.com/in/adekoye-adewale',
            'https://github.com/Adekoye-Adewale',
            'https://x.com/adekoye_adewale',
        ],
    },
};

export default function AboutAdekoyeAdewalePage() {
    return (
        <>
            <Script
                id="adekoye-adewale-profile-schema"
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify(profileSchema),
                }}
            />
            <main>
                <AboutPageComponent />
            </main>
        </>
    );
}
