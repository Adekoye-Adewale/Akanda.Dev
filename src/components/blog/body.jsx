import BlogArticle from './blogArticle';
import RelatedArticles from './relatedArticles';
import style from './blog.module.css';

export default function BlogBody({ blog, related }) {
    return (
        <div className={style.blog__body}>
            <BlogArticle blog={blog} />
            <RelatedArticles related={related} />
        </div>
    );
}
