import Link from 'next/link';
import Image from 'next/image';
import style from './blog.module.css';

export default function Cards({ Contents = [] }) {
    if (!Contents || Contents.length === 0) {
        return (
            <div className={style.archive__cards}>
                <p>New deep-dive engineering articles are arriving shortly.</p>
            </div>
        );
    }

    return (
        <div className={style.archive__cards}>
            {Contents.map((card) => (
                <Link
                    href={card.slug}
                    title={card.title}
                    className={style.archive__card}
                    key={card.id}
                >
                    <Card img={card.img} title={card.title} />
                </Link>
            ))}
        </div>
    );
}

const Card = ({ img, title }) => {
    return (
        <>
            <div className={style.archive__card__img__wrap}>
                {img && <Image {...img} alt={img.alt || title} />}
            </div>
            <span className={style.archive__card__title}>{title}</span>
        </>
    );
};
