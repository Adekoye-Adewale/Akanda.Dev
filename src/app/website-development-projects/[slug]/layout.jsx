import Script from 'next/script';
import { buildProjectSeo } from './page';

export default async function Layout({ children, params }) {
    const resolvedParams = await params;
    const { schema } = await buildProjectSeo(resolvedParams);

    return (
        <>
            {schema && (
                <Script
                    id="portfolio-schema"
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
