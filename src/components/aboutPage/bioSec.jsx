import React from 'react';
import { Body, SubTitle, Title } from '../text';
import { FadeIn, FadeInLeft } from '../ui/enteranceAnimation';
import { Akanda } from '@/webContents/aboutPage';
import style from './about.module.css';

export default function BioSec() {
    const { biography } = Akanda;

    return (
        <section
            className={style.bio__sec}
            aria-labelledby="about-adekoye-adewale-heading"
        >
            <div className={style.bio__grid}>
                <div className={style.bio__narrative}>
                    <FadeInLeft>
                        <div id="about-adekoye-adewale-heading">
                            <Title title={biography.heading} />
                        </div>
                    </FadeInLeft>
                    <FadeIn delay={0.2}>
                        <div className={style.bio__paragraphs}>
                            {biography.paragraphs.map((paragraph, index) => (
                                <Body key={index} text={paragraph} />
                            ))}
                        </div>
                    </FadeIn>
                </div>

                <FadeIn delay={0.3}>
                    <aside
                        className={style.bio__facts__card}
                        aria-label="Key facts about Adekoye Adewale"
                    >
                        <SubTitle subTitle={biography.factsTitle} />
                        <dl className={style.bio__facts__list}>
                            {biography.facts.map((fact) => (
                                <div
                                    key={fact.label}
                                    className={style.bio__fact__row}
                                >
                                    <dt>{fact.label}</dt>
                                    <dd>{fact.value}</dd>
                                </div>
                            ))}
                        </dl>
                    </aside>
                </FadeIn>
            </div>
        </section>
    );
}
