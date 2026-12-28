import Script from 'next/script';
import { buildBlogSeo } from './page';

export default async function Layout({ children, params }) {
    const resolvedParams = await params;
    const { schema } = await buildBlogSeo(resolvedParams);

    return (
        <>
            {schema && (
                <Script
                    id="blog-schema"
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{
                        __html: JSON.stringify(schema),
                    }}
                />
            )}
            <main>{children}</main>
        </>
    );
}
