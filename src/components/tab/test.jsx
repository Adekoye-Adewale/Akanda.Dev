'use client';
import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import TabTitleBtn from './tabTitle';
import style from './tab.module.css';

const DemoTabs = [
    {
        title: 'tab1',
        label: 'Tab 1',
        render: () => (
            <p>
                Security-first enterprise architecture built with modern React 19 and Next.js 16 patterns.
            </p>
        ),
    },
    {
        title: 'tab2',
        label: 'Tab 2',
        render: () => (
            <p>
                Idempotent financial state machines, ACID transactions, and high-converting headless storefronts.
            </p>
        ),
    },
    {
        title: 'tab3',
        label: 'Tab 3',
        render: () => (
            <p>
                Zero-dependency design system tooling, token compilers, and automated E2E verification.
            </p>
        ),
    },
];

const tabContentVariants = {
    initial: { y: 10, opacity: 0 },
    enter: { y: 0, opacity: 1 },
    exit: { y: -10, opacity: 0 },
};

export default function TabDemo() {
    const [activeTab, setActiveTab] = useState(DemoTabs[0]);

    const isSelected = (copy) => activeTab.title === copy.title;

    return (
        <div className={style.tab__boxes__wrap}>
            <div className={style.tab__box}>
                <div className={style.title__btns__wrap}>
                    {DemoTabs.map((copy) => (
                        <div
                            className={[
                                style.title__btn__wrap,
                                isSelected(copy) ? style.active : '',
                            ].join(' ')}
                            key={copy.title}
                            onClick={() => setActiveTab(copy)}
                        >
                            <TabTitleBtn text={copy.label} />
                        </div>
                    ))}
                </div>

                <div className={style.tabContent}>
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeTab.title}
                            variants={tabContentVariants}
                            initial="initial"
                            animate="enter"
                            exit="exit"
                            transition={{ duration: 0.3 }}
                        >
                            {activeTab.render()}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
}
