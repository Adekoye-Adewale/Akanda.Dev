import { fetchContent, sanitizeSlug } from '@/app/api/contentful';
import { processBlogContent } from '@/app/blog/[title]/page';

export { sanitizeSlug };

export async function getBlogArticlesList() {
    const content = await fetchContent();
    const blogContent = content?.blog?.items || [];

    return blogContent
        .map(processBlogContent)
        .sort(
            (a, b) =>
                new Date(b.rawDatePublished || b.seoContent?.datePublished || 0) -
                new Date(a.rawDatePublished || a.seoContent?.datePublished || 0)
        );
}
