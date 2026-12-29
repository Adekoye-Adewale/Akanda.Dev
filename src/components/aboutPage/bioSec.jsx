'use client';
import React from 'react';
import { Body, SubTitle, Title } from '../text';
import { FadeInLeft, FadeInRight } from '../ui/enteranceAnimation';
import SectionRotate from '../util/sectionRotate';
import WhyChoose from '../whyChooseSec';
import { Akanda } from '@/webContents/aboutPage';
import style from './about.module.css';

export default function BioSec() {
    const { biography } = Akanda;

    return (
        <>
            {/* Section 1: Concise Who Is Adekoye Adewale editorial split (matches HomeAboutSec pacing) */}
            <SectionRotate className={style.bio__intro__sec}>
                <div
                    className={style.bio__split__wrap}
                    aria-labelledby="about-adekoye-adewale-heading"
                >
                    <FadeInLeft>
                        <div
                            id="about-adekoye-adewale-heading"
                            className={style.bio__heading__col}
                        >
                            <Title title={biography.heading} />
                            <SubTitle subTitle={biography.lead} />
                        </div>
                    </FadeInLeft>

                    <div aria-hidden="true" />

                    <FadeInRight>
                        <div className={style.bio__paragraphs}>
                            {biography.paragraphs.map((paragraph, index) => (
                                <Body key={index} text={paragraph} />
                            ))}
                        </div>
                    </FadeInRight>
                </div>
            </SectionRotate>

            {/* Section 2: Profile At a Glance using the exact WhyChoose section style from the Home page */}
            <SectionRotate className={style.glance__sec}>
                <WhyChoose
                    title={biography.factsTitle}
                    desc={biography.glanceDesc}
                    Why={biography.glanceList}
                />
            </SectionRotate>
        </>
    );
}
