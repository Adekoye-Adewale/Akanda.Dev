'use client';
import { useRef } from 'react';
import { useScroll, useTransform, motion } from 'framer-motion';
import style from './about.module.css';
import HeroSecTwo from './heroSecTwo';
import AboutGlobeCanvas from './globe/AboutGlobeCanvas';

// Deterministic hand-torn deckled paper edge profile (21 sample points along top & bottom margins)
const TOP_DECKLE_NOTCHES = [
    0.4, 1.35, 0.55, 1.85, 0.9, 0.3, 1.55, 0.75, 2.05, 0.6, 1.4, 1.95, 0.5,
    1.25, 0.35, 1.75, 0.85, 1.5, 0.45, 1.3, 0.35,
];
const BOTTOM_DECKLE_NOTCHES = [
    0.45, 1.5, 0.7, 1.2, 1.95, 0.55, 1.35, 1.8, 0.4, 1.6, 0.85, 1.45, 2.0,
    0.6, 1.3, 0.5, 1.75, 0.95, 1.4, 0.65, 0.4,
];

function buildDeckledMapPolygon(vPct, hPct) {
    const left = Math.max(0, Math.min(49.6, hPct));
    const right = 100 - left;
    const width = Math.max(0.8, right - left);

    // Taper rough edge notches smoothly to flush 0 only at the very final 2% of unrolling
    const notchAmp = Math.min(1, left / 2.4);
    const topBase = vPct + 1.6 * notchAmp;
    const bottomBase = 100 - vPct - 1.6 * notchAmp;

    const pts = [];
    const steps = TOP_DECKLE_NOTCHES.length - 1;

    for (let i = 0; i <= steps; i++) {
        const x = left + (width * i) / steps;
        const y = topBase + TOP_DECKLE_NOTCHES[i] * notchAmp;
        pts.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
    }

    for (let i = steps; i >= 0; i--) {
        const x = left + (width * i) / steps;
        const y = bottomBase - BOTTOM_DECKLE_NOTCHES[i] * notchAmp;
        pts.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
    }

    return `polygon(${pts.join(', ')})`;
}

export default function Hero() {
    const container = useRef(null);
    const { scrollYProgress } = useScroll({
        target: container,
        offset: ['start start', 'end end'],
    });

    // Realistic Rough-Edged Old Map Scroll Unfurling (Left & Right from Center):
    // 1. 0.705 -> 0.755: Closed thick coiled paper map scroll rises into view at center
    // 2. 0.750 -> 0.945: Left & right coiled paper rolls unwind outward to 0% edges while thinning
    const horizontalInset = useTransform(
        scrollYProgress,
        [0, 0.71, 0.75, 0.945, 1],
        [49.5, 49.5, 49.1, 0, 0]
    );
    const verticalInset = useTransform(
        scrollYProgress,
        [0, 0.71, 0.755, 0.945, 1],
        [10, 10, 3.2, 0, 0]
    );

    const scrollClipPath = useTransform(
        [verticalInset, horizontalInset],
        ([v, h]) => (h <= 0.04 && v <= 0.04 ? 'none' : buildDeckledMapPolygon(v, h))
    );

    const stageOpacity = useTransform(
        scrollYProgress,
        [0, 0.705, 0.74, 1],
        [0, 0, 1, 1]
    );
    const stageScale = useTransform(
        scrollYProgress,
        [0.705, 0.76, 0.945],
        [0.88, 0.96, 1]
    );
    const sheetRotateX = useTransform(
        scrollYProgress,
        [0.73, 0.945],
        [7, 0]
    );
    const sheetTranslateZ = useTransform(
        scrollYProgress,
        [0.73, 0.945],
        [-75, 0]
    );
    const sectionPointerEvents = useTransform(scrollYProgress, (v) =>
        v >= 0.85 ? 'auto' : 'none'
    );

    // Coiled paper roll geometry: starts thick (48px) when tightly rolled, thins (18px) as paper unwinds
    const coilSidePct = useTransform(
        horizontalInset,
        (h) => `${h.toFixed(2)}%`
    );
    const coilTopBottomPct = useTransform(
        verticalInset,
        (v) => `${Math.max(0, v - 0.8).toFixed(2)}%`
    );
    const coilWidthPx = useTransform(
        scrollYProgress,
        [0.71, 0.75, 0.945],
        [46, 44, 18]
    );
    const coilOpacity = useTransform(
        scrollYProgress,
        [0, 0.705, 0.735, 0.925, 0.975, 1],
        [0, 0, 1, 1, 0, 0]
    );
    const parchmentOverlayOpacity = useTransform(
        scrollYProgress,
        [0, 0.72, 0.76, 0.91, 0.975, 1],
        [0, 0, 1, 0.85, 0, 0]
    );

    // Horizontal texture shift on coils so paper fibers visibly unwind as the rolls travel outward
    const leftCoilBgPos = useTransform(
        scrollYProgress,
        [0.74, 0.945],
        ['0px 0px', '-160px 0px']
    );
    const rightCoilBgPos = useTransform(
        scrollYProgress,
        [0.74, 0.945],
        ['0px 0px', '160px 0px']
    );

    return (
        <section className={style.hero} ref={container}>
            {/* SVG procedural filters for authentic rough torn map edges & matte fibrous vellum grain */}
            <svg
                aria-hidden="true"
                className={style.scroll__svg__defs}
                width="0"
                height="0"
            >
                <defs>
                    <filter
                        id="rough-map-coil-edge"
                        x="-18%"
                        y="-6%"
                        width="136%"
                        height="112%"
                    >
                        <feTurbulence
                            type="fractalNoise"
                            baseFrequency="0.05 0.16"
                            numOctaves="4"
                            seed="17"
                            result="noise"
                        />
                        <feDisplacementMap
                            in="SourceGraphic"
                            in2="noise"
                            scale="7"
                            xChannelSelector="R"
                            yChannelSelector="G"
                        />
                    </filter>

                    <filter
                        id="rough-map-torn-trim"
                        x="-4%"
                        y="-35%"
                        width="108%"
                        height="170%"
                    >
                        <feTurbulence
                            type="fractalNoise"
                            baseFrequency="0.035 0.22"
                            numOctaves="4"
                            seed="29"
                            result="tornNoise"
                        />
                        <feDisplacementMap
                            in="SourceGraphic"
                            in2="tornNoise"
                            scale="11"
                            xChannelSelector="R"
                            yChannelSelector="G"
                        />
                    </filter>
                </defs>
            </svg>

            <div className={style.hero__sticky__viewport}>
                <AboutGlobeCanvas scrollYProgress={scrollYProgress} />

                <motion.div
                    className={style.hero__scroll__stage}
                    style={{
                        opacity: stageOpacity,
                        scale: stageScale,
                    }}
                >
                    <motion.div
                        className={style.hero__portal__reveal}
                        style={{
                            clipPath: scrollClipPath,
                            rotateX: sheetRotateX,
                            z: sheetTranslateZ,
                            pointerEvents: sectionPointerEvents,
                        }}
                    >
                        {/* Weathered fibrous parchment sheen, fold creases, & rough deckled border trim */}
                        <motion.div
                            aria-hidden="true"
                            className={style.map__parchment__effects}
                            style={{ opacity: parchmentOverlayOpacity }}
                        >
                            <div className={style.map__deckle__top} />
                            <div className={style.map__deckle__bottom} />
                            <div className={style.map__fold__creases} />
                        </motion.div>

                        <HeroSecTwo />
                    </motion.div>

                    {/* Inner curved paper-curl shadows trailing directly inside each unwinding paper roll */}
                    <motion.div
                        aria-hidden="true"
                        className={style.map__curl__shadow__left}
                        style={{
                            left: coilSidePct,
                            top: coilTopBottomPct,
                            bottom: coilTopBottomPct,
                            opacity: parchmentOverlayOpacity,
                        }}
                    />
                    <motion.div
                        aria-hidden="true"
                        className={style.map__curl__shadow__right}
                        style={{
                            right: coilSidePct,
                            top: coilTopBottomPct,
                            bottom: coilTopBottomPct,
                            opacity: parchmentOverlayOpacity,
                        }}
                    />

                    {/* Left tightly-coiled rough-edged paper map roll (no metal, tapers as it unwinds) */}
                    <motion.div
                        aria-hidden="true"
                        className={`${style.map__paper__coil} ${style.map__paper__coil__left}`}
                        style={{
                            left: coilSidePct,
                            top: coilTopBottomPct,
                            bottom: coilTopBottomPct,
                            width: coilWidthPx,
                            opacity: coilOpacity,
                            backgroundPosition: leftCoilBgPos,
                        }}
                    >
                        <span className={style.map__coil__layers} />
                    </motion.div>

                    {/* Right tightly-coiled rough-edged paper map roll (no metal, tapers as it unwinds) */}
                    <motion.div
                        aria-hidden="true"
                        className={`${style.map__paper__coil} ${style.map__paper__coil__right}`}
                        style={{
                            right: coilSidePct,
                            top: coilTopBottomPct,
                            bottom: coilTopBottomPct,
                            width: coilWidthPx,
                            opacity: coilOpacity,
                            backgroundPosition: rightCoilBgPos,
                        }}
                    >
                        <span className={style.map__coil__layers} />
                    </motion.div>
                </motion.div>
            </div>
        </section>
    );
}
