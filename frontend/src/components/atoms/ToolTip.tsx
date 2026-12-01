"use client";
import React, { useState } from 'react'


const Tooltip = ({ tooltipText, children }: {
    tooltipText: string;
    children: React.ReactNode;
}) => {
    const [showTooltip, setShowTooltip] = useState(false);

    return (
        <div
            className="relative flex items-center w-full"
            onMouseEnter={() => setShowTooltip(true)}
            onMouseLeave={() => setShowTooltip(false)}
        >
            {children}
            {showTooltip && (
                <div
                    className="absolute bottom-full mb-2 px-3 py-2 text-sm font-medium text-black bg-secondary rounded-lg shadow-lg transition-opacity duration-300 opacity-100"
                >
                    {tooltipText}
                    <div className="absolute left-1/2 -translate-x-1/2 w-3 h-3 bg-white rotate-45"></div>
                </div>
            )}
        </div>
    );
};

export default Tooltip;
