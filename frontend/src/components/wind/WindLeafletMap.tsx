import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import { ReactNode, useEffect } from 'react';
import type { LatLngExpression, Map as LeafletMap } from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface Props {
  center: LatLngExpression;
  zoom: number;
  mapStyle: 'osm' | 'satellite';
  onRecenterReady?: (fn: () => void) => void;
  onMapReady?: (map: LeafletMap) => void;
  children?: ReactNode;
}

function RecenterHelper({
  center,
  zoom,
  onRecenterReady,
  onMapReady,
}: {
  center: LatLngExpression;
  zoom: number;
  onRecenterReady?: (fn: () => void) => void;
  onMapReady?: (map: LeafletMap) => void;
}) {
  const map = useMap();

  useEffect(() => {
    onMapReady?.(map);
  }, [map, onMapReady]);

  useEffect(() => {
    onRecenterReady?.(() => map.setView(center, zoom, { animate: true }));
  }, [map, center, zoom, onRecenterReady]);

  useEffect(() => {
    map.createPane('temperaturePane');
    map.getPane('temperaturePane')!.style.zIndex = '300';

    map.createPane('particlesPane');
    map.getPane('particlesPane')!.style.zIndex = '400';

    map.createPane('vectorsPane');
    map.getPane('vectorsPane')!.style.zIndex = '450';
  }, [map]);


  return null;
}

export function WindLeafletMap({
  center,
  zoom,
  mapStyle,
  onRecenterReady,
  onMapReady,
  children,
}: Props) {
  return (
    <MapContainer
      center={center}
      zoom={zoom}
      style={{ height: '100%', width: '100%' }}
    >
      {mapStyle === 'osm' ? (
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="© OpenStreetMap"
        />
      ) : (
        <TileLayer
          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          attribution="Tiles © Esri"
        />
      )}

      <RecenterHelper
        center={center}
        zoom={zoom}
        onRecenterReady={onRecenterReady}
        onMapReady={onMapReady}

      />

      {children}
    </MapContainer>
  );
}
