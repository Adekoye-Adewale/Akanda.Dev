'use client';
import React, { useRef } from 'react';
import { useScroll, useTransform, motion } from 'framer-motion';
import { FadeInLeft } from '../ui/enteranceAnimation';
import { Heading, SubTitle } from '../text';
import Image from 'next/image';
import { Akanda } from '@/webContents/aboutPage';
import style from './about.module.css';

export default function IntroSec() {
    const galleryRef = useRef(null);
    const { scrollYProgress } = useScroll({
        target: galleryRef,
        offset: ['start end', 'end start'],
    });

    // Subtle opposing vertical scroll parallax between the high and low staggered rows
    const highRowY = useTransform(scrollYProgress, [0, 1], [22, -26]);
    const lowRowY = useTransform(scrollYProgress, [0, 1], [-18, 24]);

    const intro = Akanda.alwaysReady;

    return (
        <section className={style.intro__sec}>
            <FadeInLeft delay={0.35}>
                <motion.div
                    className={style.intro__sec__title}
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true, amount: 0.3 }}
                >
                    <Heading head={intro.title} />
                </motion.div>
            </FadeInLeft>

            <div
                ref={galleryRef}
                className={style.intro__gallery__strip}
                aria-label="Portraits and moments of Adekoye Adewale"
            >
                {intro.gallery.map((photo, index) => {
                    const isHigh = photo.row === 'high';
                    return (
                        <motion.div
                            key={photo.id}
                            className={`${style.intro__gallery__slot} ${
                                isHigh
                                    ? style.intro__gallery__high
                                    : style.intro__gallery__low
                            }`}
                            style={{ y: isHigh ? highRowY : lowRowY }}
                        >
                            <motion.div
                                className={style.intro__gallery__card}
                                initial={{
                                    opacity: 0,
                                    y: isHigh ? -36 : 42,
                                    scale: 0.92,
                                    rotate: photo.tilt * 1.8,
                                    filter: 'blur(8px)',
                                }}
                                whileInView={{
                                    opacity: 1,
                                    y: 0,
                                    scale: 1,
                                    rotate: photo.tilt,
                                    filter: 'blur(0px)',
                                }}
                                whileHover={{
                                    scale: 1.09,
                                    rotate: 0,
                                    zIndex: 20,
                                    transition: {
                                        type: 'spring',
                                        stiffness: 320,
                                        damping: 22,
                                    },
                                }}
                                viewport={{ once: true, amount: 0.15 }}
                                transition={{
                                    duration: 0.95,
                                    delay: index * 0.075,
                                    ease: [0.22, 1, 0.36, 1],
                                    opacity: {
                                        duration: 1.2,
                                        delay: index * 0.075,
                                        ease: [0.25, 0.1, 0.25, 1],
                                    },
                                    filter: {
                                        duration: 1.0,
                                        delay: index * 0.075,
                                        ease: 'easeOut',
                                    },
                                }}
                            >
                                <Image
                                    src={photo.src}
                                    alt={photo.alt}
                                    width={photo.width}
                                    height={photo.height}
                                    sizes="(max-width: 767px) 32vw, (max-width: 1199px) 17vw, 9vw"
                                    className={style.intro__gallery__img}
                                />
                            </motion.div>
                        </motion.div>
                    );
                })}
            </div>

            <FadeInLeft delay={0.35}>
                <div className={style.intro__sec__sub__title}>
                    <SubTitle subTitle={intro.subTitle} />
                </div>
            </FadeInLeft>
        </section>
    );
}
