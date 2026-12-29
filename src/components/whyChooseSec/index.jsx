import React from 'react';
import { Body, Title } from '../text';
import style from './whyChoose.module.css';
import { FadeInLeft } from '../ui/enteranceAnimation';

export default function WhyChoose({
    Why,
    desc,
    title = 'Why choose Akanda.Dev?',
}) {
    return (
        <>
            <FadeInLeft>
                <Title title={title} />
            </FadeInLeft>
            <div className={style.wrap}>
                <div className={style.copy__wrap}>
                    <FadeInLeft delay={'500ms'}>
                        <Body text={desc} />
                    </FadeInLeft>
                </div>
                <div className={style.list__wrap}>
                    {Why.map((choose, index) => (
                        <div
                            key={choose.label || choose.title || index}
                            className={style.list}
                        >
                            <span className={style.hover}></span>
                            <span className={style.list__word}>
                                {choose.label && (
                                    <small className={style.list__label}>
                                        {choose.label}
                                    </small>
                                )}
                                <span>{choose.title}</span>
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}
