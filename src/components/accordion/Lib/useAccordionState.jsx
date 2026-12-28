import { useState } from 'react';

export const useAccordionState = ({ Content }) => {
    const [activeTab, setActiveTab] = useState(() => Content?.[0] ?? null);
    return { activeTab, setActiveTab };
};
