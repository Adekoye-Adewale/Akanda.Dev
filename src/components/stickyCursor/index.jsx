'use client';
import { useState, useRef } from 'react';
import { motion, useMotionValue, useSpring, transform, animate } from 'framer-motion';

export default function StickyCursor({ stickyElement: stickyElementRef }) {
    const [isHovered, setIsHovered] = useState(false);
    const isHoveredRef = useRef(false);
    const cursorNodeRef = useRef(null);
    const cursorSize = isHovered ? 120 : 20;

    const mouseX = useMotionValue(0);
    const mouseY = useMotionValue(0);
    const scaleX = useMotionValue(1);
    const scaleY = useMotionValue(1);

    const smoothOptions = { damping: 20, stiffness: 100, mass: 0.1 };
    const smoothMouseX = useSpring(mouseX, smoothOptions);
    const smoothMouseY = useSpring(mouseY, smoothOptions);

    const attachCursorRef = (node) => {
        cursorNodeRef.current = node;
        if (!node) return;

        const targetEl = stickyElementRef?.current;

        const handleMouseEnter = () => {
            isHoveredRef.current = true;
            setIsHovered(true);
        };

        const handleMouseLeave = () => {
            isHoveredRef.current = false;
            setIsHovered(false);
            scaleX.set(1);
            scaleY.set(1);
            if (cursorNodeRef.current) {
                animate(
                    cursorNodeRef.current,
                    { scaleX: 1, scaleY: 1 },
                    { duration: 0.1, type: 'spring' }
                );
            }
        };

        const handleMouseMove = (e) => {
            const { clientX, clientY } = e;
            const activeSize = isHoveredRef.current ? 120 : 20;
            const el = stickyElementRef?.current;

            if (isHoveredRef.current && el) {
                const { left, top, height, width } = el.getBoundingClientRect();
                const center = { x: left + width / 2, y: top + height / 2 };
                const distance = { x: clientX - center.x, y: clientY - center.y };

                if (cursorNodeRef.current) {
                    const angle = Math.atan2(distance.y, distance.x);
                    animate(
                        cursorNodeRef.current,
                        { rotate: `${angle}rad` },
                        { duration: 0 }
                    );
                }

                const absDistance = Math.max(
                    Math.abs(distance.x),
                    Math.abs(distance.y)
                );
                scaleX.set(transform(absDistance, [0, height / 2], [1, 1.3]));
                scaleY.set(transform(absDistance, [0, width / 2], [1, 0.8]));

                mouseX.set(center.x - activeSize / 2 + distance.x * 0.1);
                mouseY.set(center.y - activeSize / 2 + distance.y * 0.1);
            } else {
                mouseX.set(clientX - activeSize / 2);
                mouseY.set(clientY - activeSize / 2);
            }
        };

        if (targetEl) {
            targetEl.addEventListener('mouseenter', handleMouseEnter);
            targetEl.addEventListener('mouseleave', handleMouseLeave);
        }
        window.addEventListener('mousemove', handleMouseMove);

        return () => {
            if (targetEl) {
                targetEl.removeEventListener('mouseenter', handleMouseEnter);
                targetEl.removeEventListener('mouseleave', handleMouseLeave);
            }
            window.removeEventListener('mousemove', handleMouseMove);
            cursorNodeRef.current = null;
        };
    };

    const template = ({ rotate, scaleX: sx, scaleY: sy }) => {
        return `rotate(${rotate}) scaleX(${sx}) scaleY(${sy})`;
    };

    return (
        <motion.div
            transformTemplate={template}
            style={{
                left: smoothMouseX,
                top: smoothMouseY,
                scaleX,
                scaleY,
            }}
            animate={{
                width: cursorSize,
                height: cursorSize,
            }}
            className="cursor"
            ref={attachCursorRef}
        >
            <div className="cursor__inner" />
        </motion.div>
    );
}
