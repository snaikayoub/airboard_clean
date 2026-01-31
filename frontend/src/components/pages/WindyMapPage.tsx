import { useEffect, useState, useCallback, useMemo } from 'react';
import type { Map as LeafletMap } from 'leaflet';
import { Target } from 'lucide-react';

import { WindMap } from '../wind/WindMap';
import { WindLeafletMap } from '../wind/WindLeafletMap';
import { WindVectorOverlay } from '../wind/WindVectorOverlay';
import { WindParticlesOverlay } from '../wind/WindParticlesOverlay';
import { WindParticlesOverlayGP2 } from '../wind/WindParticlesOverlayGP2';
import { WindTemperatureOverlay } from '../wind/WindTemperatureOverlay';
import { WindCompass } from '../wind/WindCompass';
import { GP2Marker } from '../map/GP2Marker';

import { Timeline } from '../ui/Timeline';
import { useGP2Frames } from '../../hooks/useGP2Frames';

import { GridPoint } from '../../lib/wind-types';

const API_BASE = 'http://127.0.0.1:5000';

const GP2_LAT = 32.232333;
const GP2_LON = -9.251556;

const NX = 21;
const NY = 21;
const SPAN = 0.15;

export default function WindyMapPage() {
  /* ======================================================
     ÉTATS EXISTANTS
     ====================================================== */

  const [weatherData, setWeatherData] = useState<GridPoint[]>([]);
  const [tempMin, setTempMin] = useState(15);
  const [tempMax, setTempMax] = useState(30);
  const [isAnimating, setIsAnimating] = useState(true);

  const [leafletMap, setLeafletMap] = useState<LeafletMap | null>(null);
  const [mapStyle, setMapStyle] = useState<'osm' | 'satellite'>('osm');

  const [showVectors, setShowVectors] = useState(false);
  const [showParticlesLayer, setShowParticlesLayer] = useState(true);
  const [showTemperatureLayer, setShowTemperatureLayer] = useState(false);

  const [, setCursorData] = useState<any>(null);
  const [recenterFn, setRecenterFn] = useState<(() => void) | null>(null);

  // ✅ localIndex déclaré ICI (avant son utilisation)
  const [localIndex, setLocalIndex] = useState(0);

  /* ======================================================
     🆕 DONNÉES GP2 (SOURCE TEMPORELLE)
     ====================================================== */

  const {
    frames: gp2Frames,
    loading: gp2Loading,
    error: gp2Error,
  } = useGP2Frames({
    url: '/gp2.txt',
    centerLat: GP2_LAT,
    centerLon: GP2_LON,
    nx: NX,
    ny: NY,
    span: SPAN,
  });

  // ✅ lastFrames calculé APRÈS useGP2Frames
  const lastFrames = useMemo(() => {
    if (gp2Frames.length === 0) return [];

    return gp2Frames.slice(
      Math.max(0, gp2Frames.length - 5),
      gp2Frames.length
    );
  }, [gp2Frames]);

  // ✅ activeGP2Frame et activeGP2Time calculés APRÈS lastFrames et localIndex
  const activeGP2Frame = lastFrames[localIndex]?.payload ?? null;
  const activeGP2Time = lastFrames[localIndex]?.time ?? null;

  /* ======================================================
     DONNÉES MÉTÉO CLASSIQUES (API / FALLBACK)
     ====================================================== */

  const generateFallbackData = useCallback(() => {
    const grid: GridPoint[] = [];
    const size = NX;

    let minT = Infinity;
    let maxT = -Infinity;

    for (let i = 0; i < size; i++) {
      for (let j = 0; j < size; j++) {
        const lat = GP2_LAT - SPAN + (i / (size - 1)) * SPAN * 2;
        const lon = GP2_LON - SPAN + (j / (size - 1)) * SPAN * 2;
        const temp = 18 + Math.sin(lat * 10 + lon * 10) * 5;

        grid.push({ lat, lon, temp, u: 2, v: 1 });

        minT = Math.min(minT, temp);
        maxT = Math.max(maxT, temp);
      }
    }

    setWeatherData(grid);
    setTempMin(Math.floor(minT));
    setTempMax(Math.ceil(maxT));
  }, []);

  const fetchWeatherData = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/fields`);
      if (!res.ok) throw new Error();

      const data = await res.json();
      const grid: GridPoint[] = [];

      let minT = Infinity;
      let maxT = -Infinity;

      for (let i = 0; i < data.grid.ny; i++) {
        for (let j = 0; j < data.grid.nx; j++) {
          const lat =
            data.grid.lat_min +
            (i / (data.grid.ny - 1)) *
            (data.grid.lat_max - data.grid.lat_min);

          const lon =
            data.grid.lon_min +
            (j / (data.grid.nx - 1)) *
            (data.grid.lon_max - data.grid.lon_min);

          const temp = data.temp[i][j];
          const u = data.u[i][j];
          const v = data.v[i][j];

          grid.push({ lat, lon, temp, u, v });

          minT = Math.min(minT, temp);
          maxT = Math.max(maxT, temp);
        }
      }

      setWeatherData(grid);
      setTempMin(Math.floor(minT));
      setTempMax(Math.ceil(maxT));
    } catch {
      generateFallbackData();
    }
  }, [generateFallbackData]);

  useEffect(() => {
    console.log(
      'ANIM',
      localIndex,
      activeGP2Time,
      activeGP2Frame?.[0]
    );
  }, [localIndex, activeGP2Time, activeGP2Frame]);

  // ✅ Synchronisation de localIndex avec lastFrames
  useEffect(() => {
    if (localIndex >= lastFrames.length) {
      setLocalIndex(Math.max(0, lastFrames.length - 1));
    }
  }, [lastFrames, localIndex]);

  useEffect(() => {
    fetchWeatherData();
  }, [fetchWeatherData]);

  useEffect(() => {
    if (!isAnimating || lastFrames.length <= 1) return;

    const id = setInterval(() => {
      setLocalIndex((i) => (i + 1) % lastFrames.length);
    }, 900); // vitesse animation (ms)

    return () => clearInterval(id);
  }, [isAnimating, lastFrames.length]);

  /* ======================================================
     RENDER
     ====================================================== */

  // Affichage d'un loader pendant le chargement
  if (gp2Loading) {
    return (
      <div style={{ height: 'calc(100vh - 4rem)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span>Chargement des données GP2...</span>
      </div>
    );
  }

  // Affichage d'une erreur si nécessaire
  if (gp2Error) {
    console.error('Erreur GP2:', gp2Error);
  }

  return (
    <div style={{ height: 'calc(100vh - 4rem)', position: 'relative' }}>
      <WindLeafletMap
        center={[GP2_LAT, GP2_LON]}
        zoom={14}
        mapStyle={mapStyle}
        onRecenterReady={setRecenterFn}
        onMapReady={setLeafletMap}
      >
        <WindMap
          leafletMap={leafletMap}
          weatherData={weatherData}
          tempMin={tempMin}
          tempMax={tempMax}
          showTempBackground
          tempBackgroundOpacity={0.6}
          showParticles
          particleOpacity={0.8}
          particleDensity="medium"
          showHeatmap={false}
          heatmapOpacity={0}
          showLabels={false}
          showCursorInfo
          onCursorMove={setCursorData}
        />

        {/* ===== COUCHES EXISTANTES ===== */}

        {showTemperatureLayer && (
          <WindTemperatureOverlay
            data={weatherData}
            nx={NX}
            ny={NY}
            latMin={GP2_LAT - SPAN}
            latMax={GP2_LAT + SPAN}
            lonMin={GP2_LON - SPAN}
            lonMax={GP2_LON + SPAN}
            tempMin={tempMin}
            tempMax={tempMax}
          />
        )}

        {showVectors && <WindVectorOverlay data={weatherData} />}

        {showParticlesLayer && lastFrames.length === 0 && (
          <WindParticlesOverlay
            dataByTime={[weatherData]}
            nx={NX}
            ny={NY}
            latMin={GP2_LAT - SPAN}
            latMax={GP2_LAT + SPAN}
            lonMin={GP2_LON - SPAN}
            lonMax={GP2_LON + SPAN}
          />
        )}

        {/* ===== 🆕 COUCHE GP2 PILOTÉE PAR LE TIMELINE ===== */}

        {showParticlesLayer && activeGP2Frame && (
          <WindParticlesOverlayGP2
            key={localIndex}
            frame={activeGP2Frame}
            nx={NX}
            ny={NY}
            latMin={GP2_LAT - SPAN}
            latMax={GP2_LAT + SPAN}
            lonMin={GP2_LON - SPAN}
            lonMax={GP2_LON + SPAN}
          />
        )}

        <GP2Marker lat={GP2_LAT} lon={GP2_LON} />
      </WindLeafletMap>

      {/* ===== 🆕 TIMELINE GP2 ===== */}

      {lastFrames.length > 0 && (
        <Timeline
          currentIndex={localIndex}
          maxIndex={lastFrames.length - 1}
          onChange={setLocalIndex}
          label={
            activeGP2Time
              ? new Date(activeGP2Time).toLocaleTimeString()
              : '—'
          }
        />
      )}

      {/* ===== UI EXISTANTE ===== */}

      <button
        onClick={recenterFn || undefined}
        style={{
          position: 'absolute',
          bottom: 20,
          right: 20,
          background: '#059669',
          color: 'white',
          padding: 10,
          borderRadius: 8,
          border: 'none',
        }}
      >
        <Target size={16} /> Centrer GP2
      </button>

      <button
        onClick={() =>
          setMapStyle((prev) => (prev === 'osm' ? 'satellite' : 'osm'))
        }
        style={{
          position: 'absolute',
          bottom: 70,
          right: 20,
          background: 'rgba(255,255,255,0.95)',
          color: '#111827',
          padding: '10px 14px',
          borderRadius: 8,
          border: '1px solid #e5e7eb',
          cursor: 'pointer',
          fontSize: 13,
          fontWeight: 600,
          zIndex: 1000,
        }}
      >
        {mapStyle === 'osm' ? '🛰️ Satellite' : '🗺️ Carte'}
      </button>

      {/* ===== Sélecteur de couches ===== */}
      <div
        style={{
          position: 'absolute',
          top: 20,
          right: 20,
          background: 'rgba(255,255,255,0.96)',
          borderRadius: 10,
          padding: 12,
          boxShadow: '0 6px 20px rgba(0,0,0,0.15)',
          fontSize: 13,
          zIndex: 1000,
          minWidth: 160,
        }}
      >
        <div style={{ fontWeight: 700, marginBottom: 8 }}>Couches</div>

        <label style={{ display: 'flex', gap: 8 }}>
          <input
            type="checkbox"
            checked={showVectors}
            onChange={(e) => setShowVectors(e.target.checked)}
          />
          Direction du vent
        </label>

        <label style={{ display: 'flex', gap: 8, marginTop: 6 }}>
          <input
            type="checkbox"
            checked={showParticlesLayer}
            onChange={(e) => setShowParticlesLayer(e.target.checked)}
          />
          Particules
        </label>

        <label style={{ display: 'flex', gap: 8, marginTop: 6 }}>
          <input
            type="checkbox"
            checked={showTemperatureLayer}
            onChange={(e) => setShowTemperatureLayer(e.target.checked)}
          />
          Température
        </label>
      </div>
      <button
        onClick={() => setIsAnimating((v) => !v)}
        style={{
          position: 'absolute',
          bottom: 120,
          left: '50%',
          transform: 'translateX(-50%)',
          background: isAnimating ? '#dc2626' : '#059669',
          color: '#fff',
          padding: '6px 14px',
          borderRadius: 999,
          border: 'none',
          fontSize: 12,
          fontWeight: 600,
          zIndex: 1000,
        }}
      >
        {isAnimating ? '⏸ Pause' : '▶ Lecture'}
      </button>

      <WindCompass data={weatherData} />

      {/* ===== Légende température ===== */}
      {showTemperatureLayer && (
        <div
          style={{
            position: 'absolute',
            bottom: 20,
            left: 20,
            background: 'rgba(0,0,0,0.65)',
            color: '#fff',
            padding: '8px 12px',
            borderRadius: 8,
            fontSize: 12,
            zIndex: 1000,
            width: 160,
          }}
        >
          <div style={{ fontWeight: 600, marginBottom: 6 }}>
            Température (°C)
          </div>
          <div
            style={{
              height: 10,
              background:
                'linear-gradient(to right, blue, cyan, yellow, orange, red)',
              borderRadius: 4,
            }}
          />
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginTop: 4,
              fontSize: 11,
              opacity: 0.8,
            }}
          >
            <span>{tempMin}°</span>
            <span>{tempMax}°</span>
          </div>
        </div>
      )}
    </div>
  );
}
