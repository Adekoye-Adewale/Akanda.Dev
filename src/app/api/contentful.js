import * as Contentful from 'contentful';

export function getContentfulClient() {
    const space = process.env.CONTENTFUL_SPACE_ID;
    const accessToken = process.env.CONTENTFUL_ACCESS_TOKEN;

    if (!space || !accessToken) {
        return null;
    }

    return Contentful.createClient({
        space,
        accessToken,
    });
}

export const client = getContentfulClient();

export function sanitizeSlug(slug = '') {
    return String(slug)
        .replace(/%20/g, '-')
        .replace(/%3A/g, '-')
        .replace(/%3F/g, '-')
        .replace(/[^a-zA-Z0-9-]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')
        .toLowerCase();
}

export const fetchContent = async () => {
    const activeClient = getContentfulClient();
    if (!activeClient) {
        return {
            entry: null,
            blog: { items: [] },
            portfolio: { items: [] },
        };
    }

    try {
        const entryPromise = process.env.ENTRY_ID
            ? activeClient.getEntry(process.env.ENTRY_ID).catch(() => null)
            : Promise.resolve(null);

        const [entry, articleContents, portfolioContents] = await Promise.all([
            entryPromise,
            activeClient.getEntries({ content_type: 'blog', include: 3 }),
            activeClient.getEntries({ content_type: 'portfolio', include: 3 }),
        ]);

        return {
            entry,
            blog: articleContents,
            portfolio: portfolioContents,
        };
    } catch (error) {
        console.error('Error fetching content from Contentful:', error);
        return {
            entry: null,
            blog: { items: [] },
            portfolio: { items: [] },
        };
    }
};
