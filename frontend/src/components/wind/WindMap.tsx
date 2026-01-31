import { useEffect, useRef } from 'react';
import {
  interpolateColor,
} from '../../lib/wind-utils';
import type { Map as LeafletMap } from 'leaflet';
import { GridPoint } from '../../lib/wind-types';
interface Props {
  leafletMap: LeafletMap | null;
  weatherData: GridPoint[];
  tempMin: number;
  tempMax: number;
  showTempBackground: boolean;
  tempBackgroundOpacity: number;
  showParticles: boolean;
  particleOpacity: number;
  particleDensity: string;
  showHeatmap: boolean;
  heatmapOpacity: number;
  showLabels: boolean;
  showCursorInfo: boolean;
  onCursorMove?: (data: {
    temp: number;
    windSpeed: number;
    windDirection: number;
  }) => void;
}

export function WindMap({
  leafletMap,
  weatherData,
  tempMin,
  tempMax,
  showTempBackground,
  tempBackgroundOpacity,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
  if (!leafletMap || !showTempBackground) return;

  const canvas = canvasRef.current;
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  canvas.width = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  weatherData.forEach((p) => {
    const point = leafletMap.latLngToContainerPoint([p.lat, p.lon]);
    const color = interpolateColor(p.temp, tempMin, tempMax);

    ctx.fillStyle = color;
    ctx.globalAlpha = tempBackgroundOpacity;

    ctx.fillRect(point.x - 3, point.y - 3, 6, 6);
  });
}, [
  leafletMap,
  weatherData,
  showTempBackground,
  tempMin,
  tempMax,
  tempBackgroundOpacity,
]);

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
