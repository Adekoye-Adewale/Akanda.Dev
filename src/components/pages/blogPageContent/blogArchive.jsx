import Cards from '@/components/blog/cards';
import ArchiveHero from '@/components/blog/hero';
import CtaWrap from '@/components/siteFooter/ctaWrap';
import { getBlogArticlesList } from '@/webContents/blogCopy';

export default async function BlogArchive() {
    const articles = await getBlogArticlesList();

    return (
        <main>
            <ArchiveHero />
            <section className="container__pad full__size">
                <Cards Contents={articles} />
            </section>
            <CtaWrap />
        </main>
    );
}
