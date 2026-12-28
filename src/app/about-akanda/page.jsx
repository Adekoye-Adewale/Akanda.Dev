import AboutPageComponent from '@/components/aboutPage';

export const metadata = {
    title: 'About Adekoye Adewale',
    description:
        'Meet Adekoye Adewale (Akanda.Dev) — Senior Full-Stack Software Engineer, Technical Lead & Platform Architect specializing in Security-First ERPs, Fintech Marketplaces, Design Systems, and Multi-LLM AI Automation.',
    alternates: {
        canonical: '/about-akanda',
    },
};

export default function AboutPage() {
    return (
        <main>
            <AboutPageComponent />
        </main>
    );
}
