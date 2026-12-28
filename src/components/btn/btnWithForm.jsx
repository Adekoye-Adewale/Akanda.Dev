'use client';
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ContactForm } from '../forms';
import { FadeInLeft } from '../ui/enteranceAnimation';
import style from './btn.module.css';

const formWrapVariants = {
    open: {
        opacity: 1,
        width: '100%',
        maxWidth: '500px',
        height: '100%',
        maxHeight: '800px',
        padding: '30px 20px',
        marginTop: '20px',
        transition: {
            type: 'tween',
            ease: 'circInOut',
            duration: 0.5,
        },
    },
    closed: {
        opacity: 0,
        width: '0px',
        height: '100%',
        maxHeight: '0px',
        padding: '0px 0px',
        marginTop: '0px',
        transition: {
            type: 'tween',
            ease: 'circInOut',
            duration: 0.5,
        },
    },
};

const innerContentVariants = {
    open: {
        opacity: 1,
        scale: 1,
        filter: 'blur(0px)',
        width: '100%',
        transition: {
            duration: 0.75,
            delay: 0.4,
        },
    },
    closed: {
        opacity: 0,
        scale: 0,
        filter: 'blur(20px)',
        width: '100%',
        transition: {
            duration: 0.5,
            delay: 0.1,
        },
    },
};

export default function BtnWithForm({ text }) {
    const [isActive, setIsActive] = useState(false);

    return (
        <FadeInLeft>
            <div className={`${style.wrapper} main__wrap`}>
                <motion.button
                    type="button"
                    className={`${style.button} ${style.popup__button}`}
                    onClick={() => setIsActive((prev) => !prev)}
                >
                    <PerspectiveText label={text} />
                </motion.button>
                <motion.div
                    className={`${style.form_wrap} stag__form`}
                    variants={formWrapVariants}
                    initial="closed"
                    animate={isActive ? 'open' : 'closed'}
                >
                    <motion.div
                        variants={innerContentVariants}
                        initial="closed"
                        animate={isActive ? 'open' : 'closed'}
                        style={{ width: '100%' }}
                    >
                        <ContactForm />
                    </motion.div>
                </motion.div>
            </div>
        </FadeInLeft>
    );
}

function PerspectiveText({ label }) {
    return (
        <div className={style.perspectiveText}>
            <span>{label}</span>
            <span>{label}</span>
        </div>
    );
}
