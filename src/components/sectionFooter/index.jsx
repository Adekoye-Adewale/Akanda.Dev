'use client';
import React, { useRef } from 'react';
import { circInOut, motion, useScroll, useTransform } from 'framer-motion';
import Link from 'next/link';
import { Body } from '../text';
import style from './sectionFoot.module.css';

export default function SectionFoot() {
    const container = useRef(null);

    const { scrollYProgress } = useScroll({
        target: container,
        offset: ['end 99.5%', 'end 90%'],
    });

    const y = useTransform(scrollYProgress, [0, 0.5], [0, -20]);
    const opacity = useTransform(scrollYProgress, [0, 0.6], [1, 0], {
        ease: circInOut,
    });
    const maxHeight = useTransform(scrollYProgress, [0, 1], [80, 0], {
        ease: circInOut,
    });
    const paddingBottom = useTransform(scrollYProgress, [0, 1], [20, 0]);
    const paddingTop = useTransform(scrollYProgress, [0, 1], [20, 0]);

    return (
        <motion.div
            className={`${style.wrap} sec__foot`}
            ref={container}
            style={{
                maxHeight,
                paddingTop,
                paddingBottom,
            }}
        >
            <motion.div style={{ opacity, y }}>
                <Link
                    href="https://x.com/adekoye_adewale"
                    target="_blank"
                    title="Follow @adekoye_adewale on X"
                    className={style.handle}
                >
                    @adekoye_adewale
                </Link>
            </motion.div>
            <motion.div style={{ opacity, y }} className={style.copy}>
                <Body text="Senior Full-Stack Software Engineer, Technical Lead & Platform Architect" />
            </motion.div>
            <motion.div style={{ opacity, y }} className={style.github}>
                <Link
                    href="https://github.com/Adekoye-Adewale"
                    target="_blank"
                    title="Adekoye Adewale on GitHub"
                >
                    github.com/Adekoye-Adewale
                </Link>
            </motion.div>
        </motion.div>
    );
}
