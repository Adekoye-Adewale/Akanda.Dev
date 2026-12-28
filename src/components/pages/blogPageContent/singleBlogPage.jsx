import Image from 'next/image';
import { documentToReactComponents } from '@contentful/rich-text-react-renderer';
import { BlogHero } from '@/components/blog/hero';
import BlogBody from '@/components/blog/body';
import CtaWrap from '@/components/siteFooter/ctaWrap';
import Interact from '@/components/blog/interact';
import style from '@/components/blog/blog.module.css';

function createBlogRichTextOptions(fallbackTitle = 'Blog illustration') {
    return {
        renderNode: {
            'embedded-asset-block': (node) => {
                const fields = node?.data?.target?.fields;
                const file = fields?.file;
                if (!file?.url) return null;

                const src = file.url.startsWith('//')
                    ? `https:${file.url}`
                    : file.url;
                const contentType = file.contentType || '';

                if (contentType && !contentType.startsWith('image/')) {
                    return (
                        <p>
                            <a
                                href={src}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                {fields?.title || file.fileName || 'Download attachment'}
                            </a>
                        </p>
                    );
                }

                const width = file.details?.image?.width || 1200;
                const height = file.details?.image?.height || 675;
                const alt =
                    fields?.description || fields?.title || fallbackTitle;

                return (
                    <figure className={style.inline__figure}>
                        <Image
                            src={src}
                            alt={alt}
                            title={fields?.title || alt}
                            width={width}
                            height={height}
                            sizes="(max-width: 1024px) 94vw, 960px"
                            className={style.inline__img}
                        />
                    </figure>
                );
            },
            'asset-hyperlink': (node, children) => {
                const file = node?.data?.target?.fields?.file;
                if (!file?.url) return children;
                const href = file.url.startsWith('//')
                    ? `https:${file.url}`
                    : file.url;
                return (
                    <a href={href} target="_blank" rel="noopener noreferrer">
                        {children}
                    </a>
                );
            },
            hyperlink: (node, children) => {
                const uri = node?.data?.uri || '#';
                const isExternal = /^https?:\/\//i.test(uri);
                return (
                    <a
                        href={uri}
                        {...(isExternal
                            ? { target: '_blank', rel: 'noopener noreferrer' }
                            : {})}
                    >
                        {children}
                    </a>
                );
            },
        },
    };
}

export default function SingleBlogPage({ params, relatedArticles }) {
    const {
        img,
        title: blogTitle,
        type,
        category,
        datePublished,
        articleCopy,
    } = params;

    const contentCopy = articleCopy
        ? documentToReactComponents(
              articleCopy,
              createBlogRichTextOptions(blogTitle)
          )
        : null;

    return (
        <main>
            <BlogHero
                img={img}
                title={blogTitle}
                type={type}
                category={category}
                date={datePublished}
            />
            <Interact {...params} />
            <BlogBody blog={contentCopy} related={relatedArticles} />
            <CtaWrap />
        </main>
    );
}
