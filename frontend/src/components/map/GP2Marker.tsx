import { Marker } from 'react-leaflet';
import L from 'leaflet';
import './gp2-marker.css';

interface Props {
  lat: number;
  lon: number;
}

const gp2Icon = L.divIcon({
  className: 'gp2-marker-wrapper',
  html: `
    <div class="gp2-pulse"></div>
    <div class="gp2-core"></div>
    <div class="gp2-label">GP2</div>
  `,
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

export function GP2Marker({ lat, lon }: Props) {
  return <Marker position={[lat, lon]} icon={gp2Icon} />;
}
