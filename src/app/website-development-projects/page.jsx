import PortfolioContents from '@/components/pages/PortfolioPageComponents';

export const metadata = {
    title: 'Projects & Production Systems',
    description:
        'Explore 29+ production platforms, enterprise ERPs, fintech marketplaces, design systems, and headless storefronts architected and delivered by Adekoye Adewale.',
    alternates: {
        canonical: '/website-development-projects',
    },
};

export default async function ProjectPage() {
    return <PortfolioContents />;
}
