import { useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import { GridPoint } from '../../lib/wind-types';

interface Props {
    data: GridPoint[];
}

export function WindVectorOverlay({ data }: Props) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const map = useMap();

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const redraw = () => {
            const size = map.getSize();
            canvas.width = size.x;
            canvas.height = size.y;

            ctx.clearRect(0, 0, canvas.width, canvas.height);

            data.forEach((p) => {
                const { x, y } = map.latLngToContainerPoint([p.lat, p.lon]);

                const speed = Math.sqrt(p.u * p.u + p.v * p.v);
                const angle = Math.atan2(-p.v, p.u);
                const length = Math.min(20, speed * 6);

                ctx.save();
                ctx.translate(x, y);
                ctx.rotate(angle);

                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(length, 0);
                ctx.lineTo(length - 4, -3);
                ctx.moveTo(length, 0);
                ctx.lineTo(length - 4, 3);

                ctx.strokeStyle = '#1f2937';
                ctx.lineWidth = 1.5;
                ctx.stroke();
                ctx.restore();
            });
        };

        redraw();

        map.on('move zoom resize', redraw);
        return () => {
            map.off('move zoom resize', redraw);
        };
    }, [data, map]);


    return (
        <canvas
            ref={canvasRef}
            style={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                zIndex: 410,
            }}
        />
    );
}
