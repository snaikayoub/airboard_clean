// src/hooks/useGP2Frames.ts

import { useEffect, useState } from 'react';
import { GridPoint } from '../lib/wind-types';
import { TimeFrame } from '../lib/TimeController';



interface UseGP2FramesOptions {
    url: string;        // ex: '/gp2.txt'
    centerLat: number;
    centerLon: number;
    nx?: number;
    ny?: number;
    span?: number;      // rayon spatial (degrés)
}

export function useGP2Frames({
    url,
    centerLat,
    centerLon,
    nx = 21,
    ny = 21,
    span = 0.15,
}: UseGP2FramesOptions) {
    const [frames, setFrames] = useState<TimeFrame<GridPoint[]>[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {

        async function load() {
            try {
                setLoading(true);
                setError(null);

                const res = await fetch('http://127.0.0.1:5000/api/data');
                if (!res.ok) throw new Error('Erreur API GP2');

                const json = await res.json();

                // on prend les 5 dernières mesures (les + récentes)
                const records = json.data.slice(0, 5);

                const frames = records.map((r: any) => {
                    const dirRad = (r.wind_dir * Math.PI) / 180;

                    const u = r.wind_speed * Math.cos(dirRad);
                    const v = r.wind_speed * Math.sin(dirRad);

                    const grid: GridPoint[] = [];

                    for (let i = 0; i < ny; i++) {
                        for (let j = 0; j < nx; j++) {
                            const lat = centerLat - span + (i / (ny - 1)) * span * 2;
                            const lon = centerLon - span + (j / (nx - 1)) * span * 2;

                            grid.push({
                                lat,
                                lon,
                                u,
                                v,
                                temp: r.temperature,
                            });
                        }
                    }

                    return {
                        time: new Date(r.timestamp).getTime(),
                        payload: grid,
                    };
                });

                setFrames(frames.reverse()); // ancien → récent
            } catch (e: any) {
                setError(e.message || 'Erreur GP2');
            } finally {
                setLoading(false);
            }
        }


        load();


    }, [url, centerLat, centerLon, nx, ny, span]);

    return { frames, loading, error };
}