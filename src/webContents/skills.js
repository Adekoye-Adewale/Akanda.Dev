import TabContent from '@/components/tab/tabContent';
import Image from 'next/image';

export const Tabs = [
    {
        title: 'tab1',
        label: 'Platform & ERP Architecture',
        component: ({ img, text, link }) => (
            <TabContent img={img} text={text} link={link} />
        ),
        comp: ({ aboutImg }) => <Image {...aboutImg} alt={aboutImg.alt} />,
        img: {
            src: '/images/website-development.webp',
            alt: 'Enterprise Platform and ERP Architecture',
            title: 'Platform & ERP Architecture',
            width: 600,
            height: 450,
        },
        aboutImg: {
            src: '/images/website-development.webp',
            alt: 'Enterprise Platform and ERP Architecture',
            title: 'Platform & ERP Architecture',
            width: 500,
            height: 333,
        },
        text: 'I design and build full-stack web platforms using React 19, Next.js 16, TypeScript, Node.js, Express 5, PostgreSQL (Supabase RLS), and MongoDB—enforcing 3-layer defense-in-depth RBAC, step-up 2FA, and zero browser database exposure.',
        link: {
            href: '/contact-website-developer-in-lagos',
            title: 'Discuss your platform architecture',
        },
    },
    {
        title: 'tab2',
        label: 'Fintech Marketplaces & Headless Commerce',
        component: ({ img, text, link }) => (
            <TabContent img={img} text={text} link={link} />
        ),
        comp: ({ aboutImg }) => <Image {...aboutImg} alt={aboutImg.alt} />,
        img: {
            src: '/images/ecommerce-online-shopping.webp',
            alt: 'Fintech Marketplaces and Headless Commerce',
            title: 'Fintech Marketplaces & Headless Commerce',
            width: 600,
            height: 450,
        },
        aboutImg: {
            src: '/images/ecommerce-online-shopping.webp',
            alt: 'Fintech Marketplaces and Headless Commerce',
            title: 'Fintech Marketplaces & Headless Commerce',
            width: 500,
            height: 333,
        },
        text: 'I engineer multi-vendor and peer-to-peer marketplaces with idempotent payouts (Stripe Connect, Paystack, Flutterwave), replica-set ACID transactions, KYC verification, and high-converting multi-currency headless storefronts.',
        link: {
            href: '/website-development-projects',
            title: 'Explore marketplace case studies',
        },
    },
    {
        title: 'tab3',
        label: 'Technical SEO & Headless Migrations',
        component: ({ img, text, link }) => (
            <TabContent img={img} text={text} link={link} />
        ),
        comp: ({ aboutImg }) => <Image {...aboutImg} alt={aboutImg.alt} />,
        img: {
            src: '/images/website-search-engine-optimization.webp',
            alt: 'Technical SEO and Headless Migrations',
            title: 'Technical SEO & Headless Migrations',
            width: 600,
            height: 450,
        },
        aboutImg: {
            src: '/images/website-search-engine-optimization.webp',
            alt: 'Technical SEO and Headless Migrations',
            title: 'Technical SEO & Headless Migrations',
            width: 500,
            height: 333,
        },
        text: 'I migrate live WordPress and monolithic brands to Next.js 16 + Sanity or Contentful with 100% URL slug parity, validated JSON-LD structured data, and Core Web Vitals optimization that lifts mobile PageSpeed to 94+.',
        link: {
            href: '/contact-website-developer-in-lagos',
            title: 'Plan a zero-ranking-loss migration',
        },
    },
    {
        title: 'tab4',
        label: 'AI Automation, Design Systems & Analytics',
        component: ({ img, text, link }) => (
            <TabContent img={img} text={text} link={link} />
        ),
        comp: ({ aboutImg }) => <Image {...aboutImg} alt={aboutImg.alt} />,
        img: {
            src: '/images/analytics-and-user-tracking.webp',
            alt: 'Multi-LLM AI Automation, Design Systems and Analytics',
            title: 'AI Automation, Design Systems & Analytics',
            width: 600,
            height: 450,
        },
        aboutImg: {
            src: '/images/analytics-and-user-tracking.webp',
            alt: 'Multi-LLM AI Automation, Design Systems and Analytics',
            title: 'AI Automation, Design Systems & Analytics',
            width: 500,
            height: 333,
        },
        text: 'From multi-LLM vision/structured pipelines (Claude, Gemini, OpenAI, Qwen) secured with AES-256-GCM secret boxes to zero-dependency CLI design systems and Google Consent Mode v2 (GTM/GA4) instrumentation.',
        link: {
            href: '/contact-website-developer-in-lagos',
            title: 'Automate and scale your stack',
        },
    },
];
