'use client';
import React, { useState, useCallback } from 'react';
import Lenis from 'lenis';
import Loading from './_loading/loading';

export default function Template({ children }) {
    const [ready, setReady] = useState(false);

    const mountRef = useCallback((node) => {
        if (!node) return;

        const lenis = new Lenis();
        let rafId = 0;

        const raf = (time) => {
            lenis.raf(time);
            rafId = requestAnimationFrame(raf);
        };
        rafId = requestAnimationFrame(raf);

        const readyTimer = setTimeout(() => {
            setReady(true);
        }, 7000);

        return () => {
            cancelAnimationFrame(rafId);
            lenis.destroy();
            clearTimeout(readyTimer);
        };
    }, []);

    return (
        <div ref={mountRef} style={{ contents: 'unset' }}>
            {ready ? children : <Loading />}
        </div>
    );
}
