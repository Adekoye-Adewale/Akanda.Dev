import React from 'react';
import Magnetic from '@/components/magnetic';

export default function StickHover({ children, ref }) {
    return (
        <div>
            <Magnetic>
                <div className="ccursor" ref={ref}>
                    {children}
                </div>
            </Magnetic>
        </div>
    );
}
