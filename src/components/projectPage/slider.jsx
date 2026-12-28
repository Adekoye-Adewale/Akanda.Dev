'use client';
import React from 'react';
import Image from 'next/image';
import { Splide, SplideSlide } from '@splidejs/react-splide';
import '@splidejs/react-splide/css/core';
import style from './projectPage.module.css';

const sliderOptions = {
    type: 'loop',
    drag: 'free',
    snap: true,
    gap: '1rem',
    padding: '5rem',
    perPage: 2,
    perMove: 1,
    autoWidth: true,
    autoHeight: true,
    lazyLoad: 'nearby',
    cover: true,
    breakpoints: {
        800: {
            autoHeight: true,
        },
    },
};

export default function Slider({ imgList = [] }) {
    if (!imgList || imgList.length === 0) {
        return null;
    }

    return (
        <Splide options={sliderOptions}>
            {imgList.map((list) => (
                <SplideSlide className={style.img__slider__wrap} key={list.id}>
                    <div className={`${style.img__slide} drag`}>
                        <Image
                            src={list.src}
                            alt={list.alt || list.title || 'Project preview'}
                            title={list.title || ''}
                            width={Number(list.width) || 1500}
                            height={Number(list.height) || 1100}
                            style={{ width: '100%', height: 'auto' }}
                        />
                    </div>
                </SplideSlide>
            ))}
        </Splide>
    );
}
