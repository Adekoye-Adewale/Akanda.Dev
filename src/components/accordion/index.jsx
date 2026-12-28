'use client';
import React from 'react';
import { useAccordionState } from './Lib/useAccordionState';
import { Body } from '../text';
import AccordionTitle from './accordionTitle';
import style from './accordion.module.css';

export default function Accordion({ Content }) {
    const { activeTab, setActiveTab } = useAccordionState({ Content });

    const isSelected = (tab) => activeTab?.title === tab.title;

    const handleToggle = (tab) => {
        setActiveTab((prev) => (prev?.title === tab.title ? prev : tab));
    };

    return (
        <div className={style.accordion__list}>
            {Content.map((tab) => {
                const selected = isSelected(tab);
                return (
                    <div
                        className={`${style.wrap} ${selected ? style.this : ''}`}
                        key={tab.title}
                        onClick={() => handleToggle(tab)}
                    >
                        <div
                            className={`${style.accordion__title} ${selected ? style.active : ''}`}
                        >
                            <AccordionTitle text={tab.question} />
                            <span
                                className={`${style.indicator} ${selected ? style.indicator__open : ''}`}
                                aria-hidden="true"
                            >
                                +
                            </span>
                        </div>

                        <div
                            className={`${style.accordion__content} ${selected ? style.open : ''}`}
                        >
                            <div className={style.accordion__content__inner}>
                                <Body text={tab.answer} />
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
