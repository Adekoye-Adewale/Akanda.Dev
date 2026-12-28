import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { loadingContents, loadingEntrance, loadingProgress } from './anim';
import { handleSeeMoreClick } from './library';
import { entranceFacts as EntranceFacts } from './copyContent';

function createInitialFacts() {
    return EntranceFacts.map((fact, index) => ({
        ...fact,
        opacity: index === 0 ? 1 : 0,
    }));
}

export default function Loading() {
    const [facts, setFacts] = useState(createInitialFacts);
    const [animationComplete, setAnimationComplete] = useState(false);

    const loadingRef = useCallback((node) => {
        if (!node) return;

        handleSeeMoreClick(EntranceFacts, setFacts);

        const timeout = setTimeout(() => {
            setAnimationComplete(true);
        }, 6000);

        return () => clearTimeout(timeout);
    }, []);

    return (
        <div ref={loadingRef} className="grid__center full__size loading__page">
            <motion.div
                className="opening__ball"
                variants={loadingEntrance}
                initial="initial"
                animate={animationComplete ? 'exit' : 'enter'}
                exit="exit"
            />
            <motion.div
                className="loading__contents__wrapper"
                variants={loadingContents}
                initial="initial"
                animate={animationComplete ? 'exit' : 'enter'}
                exit="exit"
            >
                <div className="loading__contents__inner__wrapper">
                    <div className="facts__wrapper">
                        {facts.map((fact, index) => (
                            <div
                                key={index}
                                className="fact__wrapper"
                                style={{ opacity: fact.opacity }}
                            >
                                <h4>{fact.title}</h4>
                                <p>{fact.fact}</p>
                            </div>
                        ))}
                    </div>
                    <div
                        className="see__more"
                        onClick={() => handleSeeMoreClick(facts, setFacts)}
                    >
                        See More
                    </div>
                </div>
                <motion.div
                    className="loading__progress"
                    variants={loadingProgress}
                    initial="initial"
                    animate={animationComplete ? 'exit' : 'enter'}
                    exit="exit"
                />
            </motion.div>
        </div>
    );
}
