// WindTemperatureOverlay.tsx
import { useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import { GridPoint } from '../../lib/wind-types';
import { sampleWindAt } from '../../lib/wind-utils';

interface Props {
    data: GridPoint[];
    nx: number;
    ny: number;
    latMin: number;
    latMax: number;
    lonMin: number;
    lonMax: number;
    tempMin: number;
    tempMax: number;
}

function tempToColor(temp: number, min: number, max: number) {
    const t = Math.max(0, Math.min(1, (temp - min) / (max - min)));

    const r = Math.round(255 * t);
    const g = Math.round(150 * (1 - Math.abs(t - 0.5) * 2));
    const b = Math.round(255 * (1 - t));

    return `rgb(${r},${g},${b})`;
}

export function WindTemperatureOverlay(props: Props) {
    const {
        data,
        nx,
        ny,
        latMin,
        latMax,
        lonMin,
        lonMax,
        tempMin,
        tempMax,
    } = props;

    const canvasRef = useRef<HTMLCanvasElement>(null);
    const map = useMap();

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        
        const draw = () => {
            const size = map.getSize();
            canvas.width = size.x;
            canvas.height = size.y;

            ctx.clearRect(0, 0, canvas.width, canvas.height);

            const step = 8; // 👈 PLUS GROS = VISIBLE

            for (let x = 0; x < canvas.width; x += step) {
                for (let y = 0; y < canvas.height; y += step) {
                    const latLng = map.containerPointToLatLng([x, y]);

                    const wind = sampleWindAt(
                        latLng.lat,
                        latLng.lng,
                        data,
                        nx,
                        ny,
                        latMin,
                        latMax,
                        lonMin,
                        lonMax
                    );

                    if (!wind || typeof wind.temp !== 'number') continue;

                    ctx.fillStyle = tempToColor(wind.temp, tempMin, tempMax);
                    ctx.globalAlpha = 0.25; // 👈 PLUS CONTRASTÉ
                    ctx.fillRect(x, y, step, step);
                }
            }

            ctx.globalAlpha = 0.35;
        };

        draw();
        map.on('moveend zoomend resize', draw);

        return () => {
            map.off('moveend zoomend resize', draw);
        };
    }, [map, data, nx, ny, latMin, latMax, lonMin, lonMax, tempMin, tempMax]);

    return (
        <canvas
            ref={canvasRef}
            className="leaflet-pane leaflet-temperature-pane"
            style={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
            }}
        />
    );

}
