'use client';
import React from 'react';
import { Splide, SplideSlide } from '@splidejs/react-splide';
import { SubTitle } from '../text';
import Image from 'next/image';
import Link from 'next/link';
import '@splidejs/react-splide/css/core';
import style from './blog.module.css';

const splideOptions = {
    type: 'loop',
    drag: 'free',
    snap: true,
    gap: '2rem',
    perPage: 3,
    perMove: 1,
    autoWidth: true,
    lazyLoad: 'nearby',
    cover: true,
    breakpoints: {
        800: {
            perPage: 2,
            gap: '1rem',
            autoHeight: true,
        },
    },
};

export default function RelatedArticles({ related }) {
    const articles = Array.isArray(related) ? related : [];

    if (articles.length === 0) {
        return null;
    }

    return (
        <div className={`${style.related__section__wrap} blog__related__section`}>
            <div className={style.related__title}>
                <SubTitle subTitle={'Related Articles'} />
            </div>
            <div className={style.related__cards__wrap}>
                <Splide options={splideOptions}>
                    {articles.map((card) => (
                        <SplideSlide
                            className={style.related__articles__wrap}
                            key={card.id}
                        >
                            <Card
                                title={card.title || 'Article Title'}
                                img={card.img}
                                slug={card.slug}
                            />
                        </SplideSlide>
                    ))}
                </Splide>
            </div>
        </div>
    );
}

const Card = ({ title, img, slug }) => {
    return (
        <Link href={slug} title={title}>
            {img && (
                <div className={style.related__articles__img__wrap}>
                    <Image {...img} alt={img.alt || title} />
                </div>
            )}
            <span className={style.related__articles__title}>{title}</span>
        </Link>
    );
};
