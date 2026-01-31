import { useEffect, useRef, useState } from 'react';
import { useMap } from 'react-leaflet';
import { GridPoint } from '../../lib/wind-types';
import { sampleWindAt } from '../../lib/wind-utils';

interface Props {
    dataByTime: GridPoint[][]; // données par pas de temps
    nx: number;
    ny: number;
    latMin: number;
    latMax: number;
    lonMin: number;
    lonMax: number;
}

interface Particle {
    lat: number;
    lon: number;
    age: number;
}

const MAX_PARTICLES = 2300;
const MAX_AGE = 90;
const DT = 0.00002;

// bornes vitesse vent (m/s ou km/h selon tes données)
const SPEED_MIN = 0;
const SPEED_MAX = 35;

export function WindParticlesOverlay({
    dataByTime,
    nx,
    ny,
    latMin,
    latMax,
    lonMin,
    lonMax,
}: Props) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const map = useMap();
    const particlesRef = useRef<Particle[]>([]);
    const animationRef = useRef<number | null>(null);

    // timeline
    const [timeIndex, setTimeIndex] = useState(0);
    const data = dataByTime[timeIndex];

    /* ======================================================
        Initialisation particules
       ====================================================== */
    if (particlesRef.current.length === 0) {
        particlesRef.current = Array.from({ length: MAX_PARTICLES }, () => ({
            lat: latMin + Math.random() * (latMax - latMin),
            lon: lonMin + Math.random() * (lonMax - lonMin),
            age: Math.random() * MAX_AGE,
        }));
    }

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || !data) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const resize = () => {
            const size = map.getSize();
            canvas.width = size.x;
            canvas.height = size.y;
        };

        resize();
        map.on('resize move zoom', resize);

        const animate = () => {
            // traînée
            ctx.globalCompositeOperation = 'destination-in';
            ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.globalCompositeOperation = 'source-over';

            particlesRef.current.forEach((p) => {
                const wind = sampleWindAt(
                    p.lat,
                    p.lon,
                    data,
                    nx,
                    ny,
                    latMin,
                    latMax,
                    lonMin,
                    lonMax
                );

                if (!wind) {
                    resetParticle(p);
                    return;
                }

                const speed = Math.sqrt(wind.u * wind.u + wind.v * wind.v);

                const prevLat = p.lat;
                const prevLon = p.lon;

                p.lon += wind.u * DT;
                p.lat += wind.v * DT;
                p.age++;

                if (
                    p.age > MAX_AGE ||
                    p.lat < latMin ||
                    p.lat > latMax ||
                    p.lon < lonMin ||
                    p.lon > lonMax
                ) {
                    resetParticle(p);
                    return;
                }

                const p1 = map.latLngToContainerPoint([prevLat, prevLon]);
                const p2 = map.latLngToContainerPoint([p.lat, p.lon]);

                ctx.beginPath();
                ctx.moveTo(p1.x, p1.y);
                ctx.lineTo(p2.x, p2.y);
                ctx.strokeStyle = speedToColor(speed, SPEED_MIN, SPEED_MAX);
                ctx.lineWidth = Math.min(2, 0.5 + speed * 0.08);
                ctx.stroke();
            });

            animationRef.current = requestAnimationFrame(animate);
        };

        animate();

        return () => {
            map.off('resize move zoom', resize);
            if (animationRef.current) cancelAnimationFrame(animationRef.current);
        };
    }, [map, data, nx, ny, latMin, latMax, lonMin, lonMax]);

    return (
        <>
            {/* Canvas */}
            <canvas
                ref={canvasRef}
                style={{
                    position: 'absolute',
                    inset: 0,
                    pointerEvents: 'none',
                    zIndex: 420,
                }}
            />

            {/* LÉGENDE */}
            <WindLegend />

            {/* TIMELINE */}
            <div
                style={{
                    position: 'absolute',
                    bottom: 20,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    zIndex: 500,
                    background: 'rgba(0,0,0,0.6)',
                    padding: '10px 14px',
                    borderRadius: 8,
                    color: '#fff',
                    fontSize: 12,
                }}
            >
                <div style={{ marginBottom: 6 }}>Timeline météo</div>
                <input
                    type="range"
                    min={0}
                    max={dataByTime.length - 1}
                    value={timeIndex}
                    onChange={(e) => setTimeIndex(Number(e.target.value))}
                    style={{ width: 260 }}
                />
                <div style={{ textAlign: 'center', marginTop: 4 }}>
                    Pas de temps : {timeIndex}
                </div>
            </div>
        </>
    );
}

/* ======================================================
    Utils
   ====================================================== */

function resetParticle(p: Particle) {
    p.lat = Math.random() * 180 - 90;
    p.lon = Math.random() * 360 - 180;
    p.age = 0;
}

// Bleu → Cyan → Jaune → Rouge
function speedToColor(speed: number, min: number, max: number): string {
    const t = Math.max(0, Math.min(1, (speed - min) / (max - min)));

    let r = 0, g = 0, b = 0;

    if (t < 0.33) {
        const k = t / 0.33;
        r = 0;
        g = Math.floor(255 * k);
        b = 255;
    } else if (t < 0.66) {
        const k = (t - 0.33) / 0.33;
        r = Math.floor(255 * k);
        g = 255;
        b = Math.floor(255 * (1 - k));
    } else {
        const k = (t - 0.66) / 0.34;
        r = 255;
        g = Math.floor(255 * (1 - k));
        b = 0;
    }

    return `rgba(${r}, ${g}, ${b}, 0.65)`;
}

/* ======================================================
    Légende
   ====================================================== */
function WindLegend() {
    return (
        <div
            style={{
                position: 'absolute',
                bottom: 100,
                left: '1.5%',
                zIndex: 500,
                background: 'rgba(0,0,0,0.6)',
                padding: 10,
                borderRadius: 8,
                color: '#fff',
                fontSize: 12,
                width: 150,
            }}
        >
            <div style={{ marginBottom: 6 }}>Vitesse du vent</div>
            <div
                style={{
                    height: 10,
                    background:
                        'linear-gradient(to right, #0033ff, #00ffff, #ffff00, #ff0000)',
                    borderRadius: 4,
                }}
            />
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginTop: 4,
                }}
            >
                <span>0</span>
                <span>Fort</span>
            </div>
        </div>
    );
}