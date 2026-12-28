'use client';
import { useState, useSyncExternalStore } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import Button from './Button';
import Nav from './Nav';
import styles from './navMenu.module.css';

const MOBILE_QUERY = '(max-width: 768px)';

function subscribeMobileMedia(callback) {
    const mql = window.matchMedia(MOBILE_QUERY);
    mql.addEventListener('change', callback);
    return () => mql.removeEventListener('change', callback);
}

function getMobileSnapshot() {
    return window.matchMedia(MOBILE_QUERY).matches;
}

function getMobileServerSnapshot() {
    return false;
}

const menu = {
    desktop: {
        open: {
            width: '480px',
            height: '650px',
            top: '-15px',
            right: '-15px',
            transition: {
                duration: 0.75,
                type: 'tween',
                ease: [0.76, 0, 0.24, 1],
            },
        },
        closed: {
            width: '100px',
            height: '40px',
            top: '0px',
            right: '0px',
            transition: {
                duration: 0.75,
                delay: 0.35,
                type: 'tween',
                ease: [0.76, 0, 0.24, 1],
            },
        },
    },
    mobile: {
        open: {
            width: '90vw',
            height: '650px',
            top: '-10px',
            right: '-10px',
            transition: {
                duration: 0.75,
                type: 'tween',
                ease: [0.76, 0, 0.24, 1],
            },
        },
        closed: {
            width: '100px',
            height: '40px',
            top: '0px',
            right: '0px',
            transition: {
                duration: 0.75,
                delay: 0.35,
                type: 'tween',
                ease: [0.76, 0, 0.24, 1],
            },
        },
    },
};

export default function NavMenu() {
    const [isActive, setIsActive] = useState(false);
    const isMobile = useSyncExternalStore(
        subscribeMobileMedia,
        getMobileSnapshot,
        getMobileServerSnapshot
    );

    const variant = isMobile ? menu.mobile : menu.desktop;

    return (
        <div className={`${styles.wrapper} ${isActive ? 'menu__control' : ''}`}>
            <motion.div
                className={styles.menu}
                variants={variant}
                animate={isActive ? 'open' : 'closed'}
                initial="closed"
            >
                <AnimatePresence>
                    {isActive && (
                        <Nav navClose={() => setIsActive(false)} />
                    )}
                </AnimatePresence>
            </motion.div>
            <Button
                isActive={isActive}
                toggleMenu={() => setIsActive((prev) => !prev)}
            />
        </div>
    );
}
