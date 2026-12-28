import { documentToReactComponents } from '@contentful/rich-text-react-renderer';
import { notFound } from 'next/navigation';
import { getContentfulClient, sanitizeSlug } from '@/app/api/contentful';
import { SingleBlogPage } from '@/components/pages/blogPageContent';

const siteURL = process.env.NEXT_PUBLIC_SITE_URL || 'https://akanda.dev';

export function processBlogContent(content) {
    const fields = content?.fields || {};
    const rawSlug = `${encodeURIComponent(fields?.title || '')}`;
    const slug = fields?.slug || sanitizeSlug(rawSlug);
    const img = fields?.img;
    const blogCopy = fields?.content;
    const system = content?.sys?.id;
    const seoContent = content?.sys || {};
    const datePublished = fields?.datePublished
        ? new Date(fields.datePublished).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
          })
        : '';

    return {
        id: system,
        title: fields?.title || 'Untitled Article',
        slug: `/blog/${slug}`,
        type: fields?.type || 'Article',
        category: fields?.category || 'Engineering',
        articleSource: fields?.articleSource || 'Akanda.Dev',
        sourceLink: fields?.sourceLink || `${siteURL}/blog/${slug}`,
        rawDatePublished: fields?.datePublished,
        datePublished,
        articleCopy: blogCopy,
        img: img?.fields?.file?.url
            ? {
                  src: img.fields.file.url.startsWith('//')
                      ? `https:${img.fields.file.url}`
                      : img.fields.file.url,
                  alt: img.fields.description || fields?.title || 'Article cover',
                  title: img.fields.title || fields?.title || '',
                  height: img.fields.file.details?.image?.height || 800,
                  width: img.fields.file.details?.image?.width || 1200,
              }
            : null,
        content,
        seoContent: {
            datePublished: seoContent.createdAt,
            dateModified: seoContent.updatedAt,
        },
    };
}

export async function generateStaticParams() {
    const client = getContentfulClient();
    if (!client) return [];

    try {
        const articleContents = await client.getEntries({ content_type: 'blog' });
        return articleContents.items
            .map((item) => {
                const slug =
                    item.fields?.slug ||
                    sanitizeSlug(encodeURIComponent(item.fields?.title || ''));
                return slug ? { title: slug } : null;
            })
            .filter(Boolean);
    } catch {
        return [];
    }
}

export async function getPost(resolvedParams) {
    const { title } = resolvedParams;
    const client = getContentfulClient();
    if (!client) {
        notFound();
        return null;
    }

    const articleContents = await client.getEntries({
        content_type: 'blog',
        include: 3,
    });

    const blogContent = articleContents.items.find((item) => {
        const candidateSlug =
            item.fields?.slug ||
            sanitizeSlug(encodeURIComponent(item.fields?.title || ''));
        return candidateSlug === title;
    });

    if (!blogContent) {
        notFound();
        return null;
    }

    return processBlogContent(blogContent);
}

function extractTextFromReactComponents(components) {
    if (!components) return '';
    let textContent = '';
    let skipFirstH2 = true;

    const extractText = (component) => {
        if (!component) return;
        if (typeof component === 'string') {
            textContent += component;
        } else if (Array.isArray(component)) {
            component.forEach(extractText);
        } else if (component.props && component.props.children) {
            if (skipFirstH2 && component.type === 'h2') {
                skipFirstH2 = false;
                return;
            }
            extractText(component.props.children);
        }
    };

    const list = Array.isArray(components) ? components : [components];
    list.forEach(extractText);
    return textContent;
}

export async function buildBlogSeo(resolvedParams) {
    const post = await getPost(resolvedParams);

    if (!post) {
        return {
            metadata: {
                title: 'Article Not Found | Akanda.Dev',
                description: 'The requested article could not be found.',
            },
            schema: null,
        };
    }

    const { title, slug, img, seoContent, articleCopy } = post;
    const contentComponents = articleCopy
        ? documentToReactComponents(articleCopy)
        : [];
    const contentText = extractTextFromReactComponents(contentComponents);
    let description = contentText.slice(0, 157);
    if (contentText.length > 157) {
        description += '...';
    }

    const metadata = {
        title: `${title} | Adekoye Adewale (Akanda.Dev)`,
        description,
        alternates: {
            canonical: `${siteURL}${slug}`,
        },
        openGraph: {
            title,
            description,
            url: `${siteURL}${slug}`,
            type: 'article',
            publishedTime: seoContent.datePublished,
            modifiedTime: seoContent.dateModified,
            images: img
                ? [
                      {
                          url: img.src,
                          alt: img.alt,
                          width: img.width,
                          height: img.height,
                      },
                  ]
                : [],
        },
        twitter: {
            card: 'summary_large_image',
            site: '@adekoye_adewale',
            creator: '@adekoye_adewale',
            title,
            description,
            images: img ? [img.src] : [],
        },
    };

    const schema = {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': `${siteURL}${slug}`,
        },
        headline: title,
        image: img ? img.src : `${siteURL}/akanda_dev.png`,
        datePublished: seoContent.datePublished,
        dateModified: seoContent.dateModified,
        author: {
            '@type': 'Person',
            name: 'Adekoye Adewale',
            url: siteURL,
        },
        publisher: {
            '@type': 'Organization',
            name: 'Akanda.Dev',
            logo: {
                '@type': 'ImageObject',
                url: `${siteURL}/akanda_dev.png`,
            },
        },
        description,
        articleBody: contentText,
    };

    return { metadata, schema, post };
}

export async function generateMetadata({ params }) {
    const resolvedParams = await params;
    const { metadata } = await buildBlogSeo(resolvedParams);
    return metadata;
}

export default async function BlogPage({ params }) {
    const resolvedParams = await params;
    const post = await getPost(resolvedParams);

    if (!post) {
        return notFound();
    }

    const client = getContentfulClient();
    const allArticlesResponse = client
        ? await client.getEntries({ content_type: 'blog', include: 3 })
        : { items: [] };
    const allArticles = allArticlesResponse.items.map(processBlogContent);

    const relatedArticles = allArticles.filter(
        (content) => content.category === post.category && content.id !== post.id
    );

    return (
        <SingleBlogPage params={post} relatedArticles={relatedArticles} />
    );
}
