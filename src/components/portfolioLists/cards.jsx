'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { getBackgroundColor } from './getBackgroundColor';
import style from './portfolioLists.module.css';

export default function Cards({ CardList = [] }) {
    const [filter, setFilter] = useState('all');

    const dynamicFrameworks = useMemo(() => {
        const seen = new Map();
        CardList.forEach((card) => {
            const raw = card.projectFramework?.trim();
            if (!raw) return;
            raw.split(/[,/]/).forEach((part) => {
                const label = part.trim();
                if (!label) return;
                const key = label.toLowerCase();
                if (!seen.has(key)) {
                    seen.set(key, label);
                }
            });
        });
        if (seen.size === 0) {
            return [
                ['next.js', 'Next.js'],
                ['react', 'React'],
                ['typescript', 'TypeScript'],
                ['wordpress', 'WordPress'],
                ['gohighlevel', 'GoHighLevel'],
                ['html & css', 'HTML & CSS'],
            ];
        }
        return Array.from(seen.entries()).sort((a, b) =>
            a[1].localeCompare(b[1])
        );
    }, [CardList]);

    const filteredList = CardList.filter((card) => {
        if (filter === 'all') return true;
        const fw = (card.projectFramework || '').toLowerCase();
        const tech = Array.isArray(card.techList)
            ? card.techList.join(' ').toLowerCase()
            : '';
        return fw.includes(filter) || tech.includes(filter);
    });

    return (
        <div className={style.parent__wrap}>
            <div className={style.parent__wrap__filter}>
                <label htmlFor="filter">Filter by Project Technology</label>
                <select
                    id="filter"
                    name="filter"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                >
                    <option value="all">All Projects ({CardList.length})</option>
                    {dynamicFrameworks.map(([value, label]) => (
                        <option key={value} value={value}>
                            {label}
                        </option>
                    ))}
                </select>
            </div>
            <div className={style.parent__card__wrap}>
                {filteredList.length > 0 ? (
                    filteredList.map((list) => (
                        <Link
                            href={list.slug?.href || '/website-development-projects'}
                            title={list.slug?.title || list.title}
                            key={list.id}
                            className={style.wrap}
                        >
                            <Card
                                img={list.img}
                                title={list.title}
                                type={list.type}
                            />
                        </Link>
                    ))
                ) : (
                    <p className={style.no__result}>
                        No projects found for this technology.
                    </p>
                )}
            </div>
        </div>
    );
}

export const Card = ({ img, title, type }) => {
    const backgroundColor = getBackgroundColor(type);
    return (
        <>
            <div className={style.img__wrap}>
                {img && <Image {...img} alt={img.alt || title} />}
                <div
                    className={style.img__wrap__label}
                    style={{ backgroundColor }}
                >
                    <span>{type}</span>
                </div>
            </div>
            <div className={style.copy__wrap}>
                <h4>{title}</h4>
            </div>
        </>
    );
};
