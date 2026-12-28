'use client';
import React, { useState, useRef } from 'react';
import Image from 'next/image';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { Body, SubTitle } from '../text';
import { AboutPillars } from '@/webContents/aboutPage';
import style from './about.module.css';

const springConfig = { stiffness: 260, damping: 26, mass: 0.25 };

function SkillRow({ item, index }) {
    const rowRef = useRef(null);
    const [isHovered, setIsHovered] = useState(false);

    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);
    const rotate = useMotionValue(0);

    const smoothX = useSpring(mouseX, springConfig);
    const smoothY = useSpring(mouseY, springConfig);
    const smoothRotate = useSpring(rotate, springConfig);

    const updatePointer = (e, snap = false) => {
        const el = rowRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const normalizedX = (x / Math.max(rect.width, 1) - 0.5) * 2;
        const tilt = normalizedX * (index % 2 === 0 ? 5 : -5);

        if (snap) {
            mouseX.jump(x);
            mouseY.jump(y);
            rotate.jump(tilt);
        } else {
            mouseX.set(x);
            mouseY.set(y);
            rotate.set(tilt);
        }
    };

    const handleMouseEnter = (e) => {
        updatePointer(e, true);
        setIsHovered(true);
    };

    const handleMouseMove = (e) => {
        updatePointer(e, false);
    };

    const handleMouseLeave = () => {
        setIsHovered(false);
        rotate.set(0);
    };

    return (
        <div
            ref={rowRef}
            className={style.list__copy__wrap}
            onMouseEnter={handleMouseEnter}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
        >
            <div>
                <SubTitle subTitle={item.label} />
            </div>

            <motion.div
                className={style.list__img__wrap}
                style={{
                    left: smoothX,
                    top: smoothY,
                    x: '-50%',
                    y: '-50%',
                    rotate: smoothRotate,
                }}
                initial={false}
                animate={{
                    opacity: isHovered ? 1 : 0,
                    scale: isHovered ? 1 : 0.65,
                }}
                transition={{
                    duration: 0.22,
                    ease: [0.22, 1, 0.36, 1],
                }}
            >
                <Image
                    {...item.aboutImg}
                    alt={item.aboutImg.alt || item.label}
                />
            </motion.div>

            <div>
                <Body text={item.text} />
            </div>
        </div>
    );
}

export default function HeroSecTwo() {
    return (
        <div className={style.hero__two__sec__wrapper}>
            <div className={style.list__wrap}>
                {AboutPillars.map((item, i) => (
                    <SkillRow key={item.title || i} item={item} index={i} />
                ))}
            </div>
        </div>
    );
}
