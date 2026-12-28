import TabContent from '@/components/tab/tabContent';
import Image from 'next/image';

export const Tabs = [
    {
        title: 'tab1',
        label: 'Platform & ERP Engineering',
        component: ({ img, text, link }) => (
            <TabContent img={img} text={text} link={link} />
        ),
        comp: ({ aboutImg }) => <Image {...aboutImg} alt={aboutImg.alt} />,
        img: {
            src: '/images/skill-erp-v3.webp',
            alt: '3-Layer Fail-Closed RBAC & Enterprise ERP Engineering',
            title: 'Platform & ERP Engineering',
            width: 600,
            height: 338,
        },
        aboutImg: {
            src: '/images/skill-erp-v3.webp',
            alt: '3-Layer Fail-Closed RBAC & Enterprise ERP Engineering',
            title: 'Platform & ERP Engineering',
            width: 260,
            height: 146,
        },
        text: 'I design and build full-stack web platforms using React 19, Next.js 16, TypeScript, Node.js, Express 5, PostgreSQL (Supabase RLS), and MongoDB, enforcing 3-layer defense-in-depth RBAC, step-up 2FA, and zero browser database exposure.',
        link: {
            href: '/contact-website-developer-in-lagos',
            title: 'Discuss your platform build',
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
            src: '/images/skill-fintech-v3.webp',
            alt: 'Idempotent Payouts, ACID Ledgers & Fintech Marketplaces',
            title: 'Fintech Marketplaces & Headless Commerce',
            width: 600,
            height: 338,
        },
        aboutImg: {
            src: '/images/skill-fintech-v3.webp',
            alt: 'Idempotent Payouts, ACID Ledgers & Fintech Marketplaces',
            title: 'Fintech Marketplaces & Headless Commerce',
            width: 260,
            height: 146,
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
            src: '/images/skill-headless-v3.webp',
            alt: 'Zero-SEO-Loss WordPress to Headless Next.js 16 Migration',
            title: 'Technical SEO & Headless Migrations',
            width: 600,
            height: 338,
        },
        aboutImg: {
            src: '/images/skill-headless-v3.webp',
            alt: 'Zero-SEO-Loss WordPress to Headless Next.js 16 Migration',
            title: 'Technical SEO & Headless Migrations',
            width: 260,
            height: 146,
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
            src: '/images/skill-ai-v3.webp',
            alt: 'Multi-LLM Vision Costing Agent, Design Systems and Analytics',
            title: 'AI Automation, Design Systems & Analytics',
            width: 600,
            height: 338,
        },
        aboutImg: {
            src: '/images/skill-ai-v3.webp',
            alt: 'Multi-LLM Vision Costing Agent, Design Systems and Analytics',
            title: 'AI Automation, Design Systems & Analytics',
            width: 260,
            height: 146,
        },
        text: 'From multi-LLM vision/structured pipelines (Claude, Gemini, OpenAI, Qwen) secured with AES-256-GCM secret boxes to zero-dependency CLI design systems and Google Consent Mode v2 (GTM/GA4) instrumentation.',
        link: {
            href: '/contact-website-developer-in-lagos',
            title: 'Automate and scale your stack',
        },
    },
];
