import ContactPageContent from '@/components/pages/ContactPageContent';

export const metadata = {
    title: 'Contact & Engineering Inquiries',
    description:
        'Engage Adekoye Adewale (Akanda.Dev) for full-stack platform engineering, system architecture, enterprise ERPs, fintech marketplaces, headless migrations, or technical leadership.',
    alternates: {
        canonical: '/contact-website-developer-in-lagos',
    },
};

export default function ContactPage() {
    return (
        <main>
            <ContactPageContent />
        </main>
    );
}
