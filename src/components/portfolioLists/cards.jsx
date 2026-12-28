'use client';

import { useState, useMemo, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { getBackgroundColor } from './getBackgroundColor';
import style from './portfolioLists.module.css';

const ITEMS_PER_PAGE = 12;

function extractCardYear(card) {
    if (card.year) return String(card.year);
    if (card.date) {
        const parsed = new Date(card.date);
        if (!Number.isNaN(parsed.getTime()) && parsed.getFullYear() > 1970) {
            return String(parsed.getFullYear());
        }
    }
    if (card.projectYear) {
        const match = String(card.projectYear).match(/\b(20\d{2})\b/);
        if (match) return match[1];
    }
    return '';
}

export default function Cards({ CardList = [] }) {
    const [techFilter, setTechFilter] = useState('all');
    const [yearFilter, setYearFilter] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const topRef = useRef(null);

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

    const dynamicYears = useMemo(() => {
        const years = new Set();
        CardList.forEach((card) => {
            const yr = extractCardYear(card);
            if (yr) years.add(yr);
        });
        return Array.from(years).sort((a, b) => Number(b) - Number(a));
    }, [CardList]);

    const filteredList = useMemo(() => {
        return CardList.filter((card) => {
            const matchesTech =
                techFilter === 'all' ||
                (card.projectFramework || '').toLowerCase().includes(techFilter) ||
                (Array.isArray(card.techList) &&
                    card.techList.join(' ').toLowerCase().includes(techFilter));

            const matchesYear =
                yearFilter === 'all' || extractCardYear(card) === yearFilter;

            return matchesTech && matchesYear;
        });
    }, [CardList, techFilter, yearFilter]);

    const totalPages = Math.max(1, Math.ceil(filteredList.length / ITEMS_PER_PAGE));
    const safePage = Math.min(currentPage, totalPages);
    const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
    const paginatedList = filteredList.slice(
        startIndex,
        startIndex + ITEMS_PER_PAGE
    );

    const handleTechChange = (e) => {
        setTechFilter(e.target.value);
        setCurrentPage(1);
    };

    const handleYearChange = (e) => {
        setYearFilter(e.target.value);
        setCurrentPage(1);
    };

    const handlePageChange = (nextPage) => {
        const clamped = Math.max(1, Math.min(nextPage, totalPages));
        setCurrentPage(clamped);
        topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const hasActiveFilters = techFilter !== 'all' || yearFilter !== 'all';

    const handleResetFilters = () => {
        setTechFilter('all');
        setYearFilter('all');
        setCurrentPage(1);
    };

    return (
        <div ref={topRef} className={style.parent__wrap}>
            <div className={style.toolbar}>
                <div className={style.filter__group}>
                    <label htmlFor="tech-filter" className={style.filter__label}>
                        Technology
                    </label>
                    <div className={style.select__wrap}>
                        <select
                            id="tech-filter"
                            name="tech-filter"
                            className={style.select}
                            value={techFilter}
                            onChange={handleTechChange}
                        >
                            <option value="all">
                                All Technologies ({CardList.length})
                            </option>
                            {dynamicFrameworks.map(([value, label]) => (
                                <option key={value} value={value}>
                                    {label}
                                </option>
                            ))}
                        </select>
                        <ChevronIcon />
                    </div>
                </div>

                <div className={style.toolbar__right}>
                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={handleResetFilters}
                            className={style.reset__btn}
                        >
                            Clear filters
                        </button>
                    )}

                    <div className={style.filter__group}>
                        <label
                            htmlFor="year-filter"
                            className={style.filter__label}
                        >
                            Project Year
                        </label>
                        <div className={style.select__wrap}>
                            <select
                                id="year-filter"
                                name="year-filter"
                                className={style.select}
                                value={yearFilter}
                                onChange={handleYearChange}
                            >
                                <option value="all">All Years</option>
                                {dynamicYears.map((yr) => (
                                    <option key={yr} value={yr}>
                                        {yr}
                                    </option>
                                ))}
                            </select>
                            <ChevronIcon />
                        </div>
                    </div>
                </div>
            </div>

            <div className={style.parent__card__wrap}>
                {paginatedList.length > 0 ? (
                    paginatedList.map((list) => (
                        <Link
                            href={
                                list.slug?.href || '/website-development-projects'
                            }
                            title={list.slug?.title || list.title}
                            key={list.id}
                            className={style.wrap}
                        >
                            <Card
                                img={list.img}
                                title={list.title}
                                type={list.type}
                                year={extractCardYear(list)}
                            />
                        </Link>
                    ))
                ) : (
                    <div className={style.empty__state}>
                        <p className={style.no__result}>
                            No projects match the selected filters.
                        </p>
                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={handleResetFilters}
                                className={style.page__btn}
                            >
                                Reset Filters
                            </button>
                        )}
                    </div>
                )}
            </div>

            {filteredList.length > 0 && (
                <div className={style.pagination__bar}>
                    <span className={style.pagination__meta}>
                        Showing {startIndex + 1}–
                        {Math.min(
                            startIndex + ITEMS_PER_PAGE,
                            filteredList.length
                        )}{' '}
                        of {filteredList.length} projects
                    </span>

                    {totalPages > 1 && (
                        <nav
                            className={style.pagination__controls}
                            aria-label="Projects pagination"
                        >
                            <button
                                type="button"
                                className={style.page__btn}
                                onClick={() => handlePageChange(safePage - 1)}
                                disabled={safePage === 1}
                            >
                                ← Prev
                            </button>

                            <div className={style.page__numbers}>
                                {Array.from(
                                    { length: totalPages },
                                    (_, idx) => idx + 1
                                ).map((pageNum) => (
                                    <button
                                        key={pageNum}
                                        type="button"
                                        onClick={() => handlePageChange(pageNum)}
                                        aria-current={
                                            pageNum === safePage
                                                ? 'page'
                                                : undefined
                                        }
                                        className={`${style.page__num} ${
                                            pageNum === safePage
                                                ? style.page__num__active
                                                : ''
                                        }`}
                                    >
                                        {pageNum}
                                    </button>
                                ))}
                            </div>

                            <button
                                type="button"
                                className={style.page__btn}
                                onClick={() => handlePageChange(safePage + 1)}
                                disabled={safePage === totalPages}
                            >
                                Next →
                            </button>
                        </nav>
                    )}
                </div>
            )}
        </div>
    );
}

function ChevronIcon() {
    return (
        <span className={style.select__chevron} aria-hidden="true">
            <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                <path
                    d="M6 9L12 15L18 9"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
        </span>
    );
}

export const Card = ({ img, title, type, year }) => {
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
                {year && (
                    <div className={style.img__wrap__year}>
                        <span>{year}</span>
                    </div>
                )}
            </div>
            <div className={style.copy__wrap}>
                <h4>{title}</h4>
            </div>
        </>
    );
};
