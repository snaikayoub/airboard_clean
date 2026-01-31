import { useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import { GridPoint } from '../../lib/wind-types';

interface Props {
    data: GridPoint[];
}

export function WindCanvasOverlay({ data }: Props) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const map = useMap();

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const size = map.getSize();
        canvas.width = size.x;
        canvas.height = size.y;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        data.forEach((p) => {
            const point = map.latLngToContainerPoint([p.lat, p.lon]);

            ctx.beginPath();
            ctx.arc(point.x, point.y, 4, 0, Math.PI * 2);
            ctx.fillStyle = '#059669';
            ctx.fill();
        });
    }, [data, map]);

    return (
        <canvas
            ref={canvasRef}
            style={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                zIndex: 400,
            }}
        />
    );
}
