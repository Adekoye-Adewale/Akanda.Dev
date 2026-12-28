import { documentToReactComponents } from '@contentful/rich-text-react-renderer';
import { notFound } from 'next/navigation';
import { getContentfulClient, sanitizeSlug } from '@/app/api/contentful';
import SingleProjectPage from '@/components/pages/PortfolioPageComponents/singleProjectPage';

const siteURL = process.env.NEXT_PUBLIC_SITE_URL || 'https://akanda.dev';

export function processWorksContent(content) {
    const fields = content?.fields || {};
    const img = fields?.projectPreview;
    const system = content?.sys?.id;
    const rawSlug = `${encodeURIComponent(fields?.brandName || '')}`;
    const projectTechnologies = fields?.projectTechnologies || [];
    const datePublished = content?.sys?.createdAt;
    const lastUpdate = content?.sys?.updatedAt;
    const slug = fields?.slug || sanitizeSlug(rawSlug);
    const projectDate = fields?.projectYear
        ? new Date(fields.projectYear).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
          })
        : '';
    const projectYear = fields?.projectYear
        ? new Date(fields.projectYear)
        : new Date(0);
    const projectYearNum =
        fields?.projectYear && !Number.isNaN(projectYear.getTime())
            ? String(projectYear.getFullYear())
            : '';

    const processedImg = img?.fields?.file?.url
        ? {
              src: img.fields.file.url.startsWith('//')
                  ? `https:${img.fields.file.url}`
                  : img.fields.file.url,
              alt: img.fields.description || fields?.brandName || 'Project preview',
              title: img.fields.title || fields?.brandName || '',
              height: img.fields.file.details?.image?.height || 800,
              width: img.fields.file.details?.image?.width || 1200,
          }
        : null;

    const processedImgList =
        fields?.imgList
            ?.filter((image) => image?.fields?.file?.url)
            .map((image) => ({
                id: image.sys.id,
                src: image.fields.file.url.startsWith('//')
                    ? `https:${image.fields.file.url}`
                    : image.fields.file.url,
                alt: image.fields.description || fields?.brandName || 'Project gallery image',
                title: image.fields.title || fields?.brandName || '',
                height: image.fields.file.details?.image?.height || 1100,
                width: image.fields.file.details?.image?.width || 1500,
            })) || [];

    return {
        id: system,
        title: fields?.brandName || 'Untitled Project',
        industry: fields?.industry || '',
        summary: fields?.summary || '',
        status: fields?.status,
        date: projectYear,
        projectYear: projectDate,
        year: projectYearNum,
        type: fields?.projectCategory || 'Platform Engineering',
        projectFramework: fields?.projectFramework || '',
        link: fields?.projectLink || '/',
        agency: fields?.agency || 'Akanda.Dev',
        serviceProvided: fields?.serviceProvided || '',
        objectiveSummary: fields?.objectiveSummary,
        mainService: fields?.mainService || '',
        mainDescription: fields?.mainDescription,
        techList: fields?.techList || [],
        img: processedImg,
        slug: {
            href: `/website-development-projects/${slug}`,
            title: fields?.brandName || 'Project Details',
        },
        imgList: processedImgList,
        projectTechnologies,
        seoContent: {
            datePublished,
            lastUpdate,
        },
    };
}

export async function generateStaticParams() {
    const client = getContentfulClient();
    if (!client) return [];

    try {
        const pageContents = await client.getEntries({ content_type: 'portfolio' });
        return pageContents.items
            .map((item) => {
                const slug =
                    item.fields?.slug ||
                    sanitizeSlug(encodeURIComponent(item.fields?.brandName || ''));
                return slug ? { slug } : null;
            })
            .filter(Boolean);
    } catch {
        return [];
    }
}

export async function getWorks(resolvedParams) {
    const { slug } = resolvedParams;
    const client = getContentfulClient();
    if (!client) {
        notFound();
        return null;
    }

    const pageContents = await client.getEntries({
        content_type: 'portfolio',
    });

    const project = pageContents.items.find((item) => {
        const candidateSlug =
            item.fields?.slug ||
            sanitizeSlug(encodeURIComponent(item.fields?.brandName || ''));
        return candidateSlug === slug;
    });

    if (!project) {
        notFound();
        return null;
    }

    return processWorksContent(project);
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

export async function buildProjectSeo(resolvedParams) {
    const work = await getWorks(resolvedParams);

    if (!work) {
        return {
            metadata: {
                title: 'Project Not Found | Akanda.Dev',
                description: 'The requested project case study could not be found.',
            },
            schema: null,
        };
    }

    const { title, summary, slug, img, agency, seoContent, mainDescription } = work;
    const contentComponents = mainDescription
        ? documentToReactComponents(mainDescription)
        : [];
    const contentText = extractTextFromReactComponents(contentComponents) || summary || '';
    let description = contentText.slice(0, 157);
    if (contentText.length > 157) {
        description += '...';
    }

    const canonicalUrl = `${siteURL}${slug?.href}`;

    const metadata = {
        title: `${title} | Case Study`,
        description,
        alternates: {
            canonical: canonicalUrl,
        },
        openGraph: {
            title,
            description,
            url: canonicalUrl,
            type: 'article',
            publishedTime: seoContent?.datePublished,
            modifiedTime: seoContent?.lastUpdate,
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
        '@type': 'CreativeWork',
        mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': canonicalUrl,
            description: summary,
        },
        headline: title,
        image: img ? img.src : `${siteURL}/akanda_dev.png`,
        datePublished: seoContent?.datePublished,
        dateModified: seoContent?.lastUpdate,
        author: {
            '@type': 'Person',
            name: 'Adekoye Adewale',
            url: siteURL,
        },
        publisher: {
            '@type': 'Organization',
            name: agency || 'Akanda.Dev',
            logo: {
                '@type': 'ImageObject',
                url: `${siteURL}/akanda_dev.png`,
            },
        },
        brand: title,
        description,
    };

    return { metadata, schema, work };
}

export async function generateMetadata({ params }) {
    const resolvedParams = await params;
    const { metadata } = await buildProjectSeo(resolvedParams);
    return metadata;
}

export default async function ProjectPage({ params }) {
    const resolvedParams = await params;
    const page = await getWorks(resolvedParams);

    if (!page) {
        return notFound();
    }

    return <SingleProjectPage params={page} />;
}
