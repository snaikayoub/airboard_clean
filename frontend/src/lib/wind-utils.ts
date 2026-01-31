import { GridPoint } from './wind-types';

export function calculateWindSpeed(u: number, v: number): number {
  return Math.sqrt(u * u + v * v);
}

export function calculateWindDirection(u: number, v: number): number {
  // direction météo (0° = nord)
  const angle = Math.atan2(u, v);
  return (angle * 180) / Math.PI + 180;
}

export function interpolateColor(
  value: number,
  min: number,
  max: number
): string {
  const t = Math.max(0, Math.min(1, (value - min) / (max - min)));
  const r = Math.round(255 * t);
  const b = Math.round(255 * (1 - t));
  return `rgb(${r}, 100, ${b})`;
}

/* ======================================================
   🌊 INTERPOLATION BILINÉAIRE — ÉTAPE 3.2
   ====================================================== */

export function sampleWindAt(
  lat: number,
  lon: number,
  grid: GridPoint[],
  nx: number,
  ny: number,
  latMin: number,
  latMax: number,
  lonMin: number,
  lonMax: number
): { u: number; v: number; temp: number } | null {
  if (
    lat < latMin || lat > latMax ||
    lon < lonMin || lon > lonMax
  ) {
    return null;
  }

  const x = ((lon - lonMin) / (lonMax - lonMin)) * (nx - 1);
  const y = ((lat - latMin) / (latMax - latMin)) * (ny - 1);

  const x0 = Math.floor(x);
  const x1 = Math.min(x0 + 1, nx - 1);
  const y0 = Math.floor(y);
  const y1 = Math.min(y0 + 1, ny - 1);

  const i00 = y0 * nx + x0;
  const i10 = y0 * nx + x1;
  const i01 = y1 * nx + x0;
  const i11 = y1 * nx + x1;

  const p00 = grid[i00];
  const p10 = grid[i10];
  const p01 = grid[i01];
  const p11 = grid[i11];

  if (!p00 || !p10 || !p01 || !p11) return null;

  const fx = x - x0;
  const fy = y - y0;

  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

  const u =
    lerp(
      lerp(p00.u, p10.u, fx),
      lerp(p01.u, p11.u, fx),
      fy
    );

  const v =
    lerp(
      lerp(p00.v, p10.v, fx),
      lerp(p01.v, p11.v, fx),
      fy
    );

  const temp =
    lerp(
      lerp(p00.temp, p10.temp, fx),
      lerp(p01.temp, p11.temp, fx),
      fy
    );

  return { u, v, temp };
  
}
export function sampleTemperatureAt(
  lat: number,
  lon: number,
  data: GridPoint[],
  nx: number,
  ny: number,
  latMin: number,
  latMax: number,
  lonMin: number,
  lonMax: number
): number | null {
  const fx = (lon - lonMin) / (lonMax - lonMin);
  const fy = (lat - latMin) / (latMax - latMin);

  if (fx < 0 || fx > 1 || fy < 0 || fy > 1) return null;

  const x = fx * (nx - 1);
  const y = fy * (ny - 1);

  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const x1 = Math.min(x0 + 1, nx - 1);
  const y1 = Math.min(y0 + 1, ny - 1);

  const i00 = y0 * nx + x0;
  const i10 = y0 * nx + x1;
  const i01 = y1 * nx + x0;
  const i11 = y1 * nx + x1;

  const tx = x - x0;
  const ty = y - y0;

  const t00 = data[i00]?.temp ?? 0;
  const t10 = data[i10]?.temp ?? 0;
  const t01 = data[i01]?.temp ?? 0;
  const t11 = data[i11]?.temp ?? 0;

  return (
    t00 * (1 - tx) * (1 - ty) +
    t10 * tx * (1 - ty) +
    t01 * (1 - tx) * ty +
    t11 * tx * ty
  );
}
export function temperatureToColor(
  temp: number,
  min: number,
  max: number
): string {
  const stops = [
    { t: 0.0, color: [44, 123, 182] },  // bleu
    { t: 0.25, color: [0, 166, 202] },
    { t: 0.5, color: [255, 255, 140] },
    { t: 0.75, color: [253, 174, 97] },
    { t: 1.0, color: [215, 25, 28] },   // rouge
  ];

  const v = Math.min(1, Math.max(0, (temp - min) / (max - min)));

  let i = 0;
  while (i < stops.length - 1 && v > stops[i + 1].t) i++;

  const a = stops[i];
  const b = stops[i + 1];

  const f = (v - a.t) / (b.t - a.t);

  const r = Math.round(a.color[0] + f * (b.color[0] - a.color[0]));
  const g = Math.round(a.color[1] + f * (b.color[1] - a.color[1]));
  const bcol = Math.round(a.color[2] + f * (b.color[2] - a.color[2]));

  return `rgb(${r}, ${g}, ${bcol})`;
}
