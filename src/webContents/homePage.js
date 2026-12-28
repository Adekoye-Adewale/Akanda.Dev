import Image from 'next/image';

export const homeHero = `<span class='italic'>Architecting</span> <span>security-first platforms </span> <div><span>built</span> <span>for real-world scale</span></div>`;

export const HomeContent = {
    intro: 'Engineering revenue-critical web platforms end-to-end.',
    introAbout:
        'I architect and ship security-first enterprise ERPs, fintech marketplaces, multi-brand design systems, and multi-LLM AI automation.',
    about:
        'Over 7+ years as a Senior Full-Stack Software Engineer and Technical Lead, I have owned complex digital products from data modeling, defense-in-depth security, and zero-dependency developer tooling to high-converting headless storefronts.',
    portfolioTitle: 'Production Systems & Selected Architectures',
    skillTitle:
        'As a Senior Full-Stack Engineer & Platform Architect, I combine defense-in-depth security, resilient data workflows, and zero-useEffect React 19 craftsmanship.',
    skill: [
        {
            title: 'Enterprise ERPs & Platform Architecture',
            description:
                'Multi-role operational platforms built with defense-in-depth RBAC, PostgreSQL RLS, step-up 2FA, and automated E2E verification.',
            since: '2019',
        },
        {
            title: 'Fintech & Peer-to-Peer Marketplaces',
            description:
                'Idempotent payout engines, multi-document ACID transactions, and KYC-verified workflows across Stripe Connect, Paystack, and Flutterwave.',
            since: '2019',
        },
        {
            title: 'Design Systems & Headless Commerce',
            description:
                'Zero-dependency token compilers, CLI component registries, and high-converting Next.js 16 headless storefronts.',
            since: '2019',
        },
        {
            title: 'Multi-LLM AI & Performance Engineering',
            description:
                'Structured vision/text LLM pipelines, Core Web Vitals optimization (94+ mobile PageSpeed), and Consent Mode v2 analytics.',
            since: '2019',
        },
    ],
    whyAkanda:
        'I treat every engagement as revenue-critical infrastructure—aligning system architecture, security boundaries, and user experience directly with measurable business outcomes.',
    whyAkandaList: [
        {
            title: 'Defense-in-Depth Security',
            text: 'Zero browser database exposure—enforcing live session checks at the proxy layer, Server Action guards, PostgreSQL Row-Level Security, step-up 2FA, and AES-256-GCM secret encryption.',
            component: ({ img }) => <Image {...img} alt={img.alt} />,
            img: {
                src: '/images/High-Quality-Code_adekoye-adewale_Akanda-Dev.png',
                alt: 'Defense-in-Depth Security Architecture',
                height: 650,
                width: 500,
            },
        },
        {
            title: 'Automated E2E Quality Assurance',
            text: 'Every critical workflow—from multi-role ERP approvals to marketplace payouts—is backed by Playwright E2E CI pipelines, strict TypeScript contracts, and observability.',
            component: ({ img }) => <Image {...img} alt={img.alt} />,
            img: {
                src: '/images/opengraphImage.png',
                alt: 'Automated E2E Quality Assurance',
                height: 650,
                width: 500,
            },
        },
        {
            title: 'Measurable Revenue & Speed Impact',
            text: 'Proven production outcomes: +135% engagement and +20% conversion within 6 weeks on e-commerce relaunches, and 94+ mobile PageSpeed scores across complex builds.',
            component: ({ img }) => <Image {...img} alt={img.alt} />,
            img: {
                src: '/images/High-Quality-Code_adekoye-adewale_Akanda-Dev.webp',
                alt: 'Measurable Revenue and Performance Impact',
                height: 650,
                width: 500,
            },
        },
        {
            title: 'Zero-Bloat Engineering Discipline',
            text: 'Clean, deterministic React 19 & Next.js 16 architectures with zero unnecessary reactive effect chains and zero-dependency design system tooling.',
            component: ({ img }) => <Image {...img} alt={img.alt} />,
            img: {
                src: '/images/opengraphImage.png',
                alt: 'Zero-Bloat Engineering Discipline',
                height: 650,
                width: 500,
            },
        },
    ],
    faq: {
        title: 'Frequently Asked Questions',
        btn: {
            href: '/contact-website-developer-in-lagos',
            text: 'Ask Adekoye',
        },
        desc: 'Planning a platform build or migration?',
    },
    cta: {
        title: 'Build With Adekoye',
        description:
            'Building a high-stakes web platform, modernizing a legacy stack, or scaling an engineering team? I architect and ship production systems engineered for security, speed, and conversion.',
        desc: 'From enterprise ERPs and fintech marketplaces to headless storefronts and multi-LLM automation, let us turn your roadmap into resilient production software.',
    },
};
