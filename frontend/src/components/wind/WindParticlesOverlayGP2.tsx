import { useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import { GridPoint } from '../../lib/wind-types';
import { sampleWindAt } from '../../lib/wind-utils';

/* ======================================================
   TYPES
   ====================================================== */

interface Particle {
    lat: number;
    lon: number;
    age: number;
}

interface Props {
    frame: GridPoint[];   // ⬅️ UN SEUL INSTANT
    nx: number;
    ny: number;
    latMin: number;
    latMax: number;
    lonMin: number;
    lonMax: number;
}

/* ======================================================
   CONSTANTES
   ====================================================== */

const MAX_PARTICLES = 6200;
const MAX_AGE = 250;
const DT = 0.00003;
const SPEED_MAX = 35;

/* ======================================================
   COMPOSANT
   ====================================================== */

export function WindParticlesOverlayGP2({
    frame,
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

    /* ===================== Init particules (1 fois) ===================== */

    /* ===================== Reset particules à chaque frame ===================== */
    useEffect(() => {
        particlesRef.current = Array.from({ length: MAX_PARTICLES }, () => ({
            lat: latMin + Math.random() * (latMax - latMin),
            lon: lonMin + Math.random() * (lonMax - lonMin),
            age: Math.random() * MAX_AGE,
        }));

        const canvas = canvasRef.current;
        if (canvas) {
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
            }
        }
    }, [frame, latMin, latMax, lonMin, lonMax]);


    /* ===================== Animation ===================== */

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || !frame) return;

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
            // Effet de traînée
            ctx.globalCompositeOperation = 'destination-in';
            ctx.fillStyle = 'rgba(0,0,0,0.88)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.globalCompositeOperation = 'source-over';

            particlesRef.current.forEach((p) => {
                const wind = sampleWindAt(
                    p.lat,
                    p.lon,
                    frame,
                    nx,
                    ny,
                    latMin,
                    latMax,
                    lonMin,
                    lonMax
                );

                if (!wind) {
                    resetParticle(p, latMin, latMax, lonMin, lonMax);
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
                    p.lat < latMin || p.lat > latMax ||
                    p.lon < lonMin || p.lon > lonMax
                ) {
                    resetParticle(p, latMin, latMax, lonMin, lonMax);
                    return;
                }

                const p1 = map.latLngToContainerPoint([prevLat, prevLon]);
                const p2 = map.latLngToContainerPoint([p.lat, p.lon]);

                ctx.beginPath();
                ctx.moveTo(p1.x, p1.y);
                ctx.lineTo(p2.x, p2.y);
                ctx.strokeStyle = speedToColor(speed);
                ctx.lineWidth = Math.min(2, 0.5 + speed * 0.08);
                ctx.stroke();
            });

            animationRef.current = requestAnimationFrame(animate);
        };

        animate();

        return () => {
            map.off('resize move zoom', resize);
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
        };
    }, [map, frame, nx, ny, latMin, latMax, lonMin, lonMax]);

    /* ===================== Render ===================== */

    return (
        <canvas
            ref={canvasRef}
            style={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                zIndex: 420,
            }}
        />
    );
}

/* ======================================================
   UTILS
   ====================================================== */

function resetParticle(
    p: Particle,
    latMin: number,
    latMax: number,
    lonMin: number,
    lonMax: number
) {
    p.lat = latMin + Math.random() * (latMax - latMin);
    p.lon = lonMin + Math.random() * (lonMax - lonMin);
    p.age = 0;
}

function speedToColor(speed: number) {
    const t = Math.min(1, speed / SPEED_MAX);
    return `hsl(${240 - 240 * t}, 100%, 60%)`;
}
