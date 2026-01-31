interface WindStatusProps {
  temp: number;
  windSpeed: number;
  windDirection: number;
}

export function WindStatus({ temp, windSpeed, windDirection }: WindStatusProps) {
  const getDirectionText = (deg: number): string => {
    const dirs = ["E", "ENE", "NE", "NNE", "N", "NNW", "NW", "WNW", "W", "WSW", "SW", "SSW", "S", "SSE", "SE", "ESE"];
    const index = Math.round(deg / 22.5) % 16;
    return dirs[index];
  };

  return (
    <div style={{
      position: 'absolute',
      bottom: 24,
      right: 24,
      backgroundColor: 'rgba(255,255,255,0.95)',
      backdropFilter: 'blur(4px)',
      borderRadius: 12,
      boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
      padding: '12px 16px',
      zIndex: 1000,
      border: '1px solid #e5e7eb'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontFamily: 'monospace', color: '#1f2937' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 2 }}>Temp</div>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#ea580c' }}>{temp.toFixed(1)}°C</div>
        </div>
        <div style={{ width: 1, height: 30, backgroundColor: '#e5e7eb' }} />
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 2 }}>Vent</div>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#059669' }}>{windSpeed.toFixed(1)} m/s</div>
        </div>
        <div style={{ width: 1, height: 30, backgroundColor: '#e5e7eb' }} />
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 2 }}>Direction</div>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#2563eb' }}>
            {windDirection.toFixed(0)}° {getDirectionText(windDirection)}
          </div>
        </div>
      </div>
    </div>
  );
}
