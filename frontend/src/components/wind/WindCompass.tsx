import { useMemo } from 'react';
import { GridPoint } from '../../lib/wind-types';

interface Props {
    data: GridPoint[];
}

function radToDeg(rad: number) {
    return (rad * 180) / Math.PI;
}

export function WindCompass({ data }: Props) {
    const { directionDeg } = useMemo(() => {
        if (data.length === 0) {
            return { directionDeg: 0 };
        }

        let sumU = 0;
        let sumV = 0;
        let sumT = 0;

        data.forEach((p) => {
            sumU += p.u;
            sumV += p.v;
            sumT += p.temp;
        });

        sumU /= data.length;
        sumV /= data.length;
        sumT /= data.length;

        // ✅ DIRECTION D'OÙ VIENT LE VENT (CORRIGÉ)
        let deg = radToDeg(Math.atan2(sumU, sumV));
        if (deg < 0) deg += 360;

        return {
            directionDeg: deg,
        };
    }, [data]);

    return (
        <div
            style={{
                position: 'absolute',
                bottom: 170,
                right: 20,

                /* 🔍 1.5x plus grand */
                width: 135,
                height: 135,

                borderRadius: '50%',
                background: 'rgba(255,255,255,0.96)',
                border: '1px solid #e5e7eb',
                boxShadow: '0 8px 26px rgba(0,0,0,0.25)',
                zIndex: 1000,

                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: 'system-ui, sans-serif',
            }}
        >
            {/* Rose des vents */}
            <div
                style={{
                    position: 'absolute',
                    fontSize: 14,
                    fontWeight: 600,
                    color: '#374151',
                }}
            >
                <div style={{ position: 'absolute', top: -52, left: -7 }}>N</div>
                <div style={{ position: 'absolute', bottom: -52, left: -7 }}>S</div>
                <div style={{ position: 'absolute', left: -56, top: -7 }}>O</div>
                <div style={{ position: 'absolute', right: -56, top: -7 }}>E</div>
            </div>

            {/* Flèche vent */}
            <div
                style={{
                    width: 0,
                    height: 0,
                    borderLeft: '12px solid transparent',
                    borderRight: '12px solid transparent',
                    borderBottom: '42px solid #dc2626',
                    transform: `rotate(${directionDeg}deg)`,
                    transformOrigin: '50% 70%',
                }}
            />

        </div>
    );
}
