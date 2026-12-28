import { fetchContent } from '@/app/api/contentful';
import { processWorksContent } from '@/app/website-development-projects/[slug]/page';

export const portfolioHero = `<span>Systems architected</span> <span>for high-stakes scale,</span> <span>security & growth</span>`;

export async function getPortfolioWorksList() {
    const content = await fetchContent();
    const worksContent = content?.portfolio?.items || [];

    const mapped = worksContent.map(processWorksContent);
    return mapped.sort((a, b) => b.date - a.date);
}
