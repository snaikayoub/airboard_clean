// src/components/ui/Timeline.tsx

import React from 'react';

interface TimelineProps {
    currentIndex: number;
    maxIndex: number;
    onChange: (index: number) => void;
    label?: string;
    disabled?: boolean;
}

export function Timeline({
    currentIndex,
    maxIndex,
    onChange,
    label,
    disabled = false,
}: TimelineProps) {
    return (
        <div style={containerStyle}>
            {label && <div style={labelStyle}>{label}</div>}

            <input
                type="range"
                min={0}
                max={maxIndex}
                step={1}
                value={currentIndex}
                disabled={disabled}
                onChange={(e) => onChange(Number(e.target.value))}
                style={rangeStyle}
            />

            <div style={indexStyle}>
                {currentIndex + 1} / {maxIndex + 1}
            </div>
        </div>
    );
}

/* ===================== Styles ===================== */

const containerStyle: React.CSSProperties = {
    position: 'absolute',
    bottom: 20,
    left: '50%',
    transform: 'translateX(-50%)',
    background: 'rgba(0,0,0,0.65)',
    color: '#fff',
    padding: '10px 14px',
    borderRadius: 8,
    fontSize: 12,
    zIndex: 600,
    minWidth: 260,
    boxShadow: '0 6px 20px rgba(0,0,0,0.25)',
};

const labelStyle: React.CSSProperties = {
    marginBottom: 6,
    fontWeight: 600,
    textAlign: 'center',
};

const rangeStyle: React.CSSProperties = {
    width: '100%',
};

const indexStyle: React.CSSProperties = {
    marginTop: 6,
    textAlign: 'center',
    opacity: 0.8,
};
