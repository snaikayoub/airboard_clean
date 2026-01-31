interface WindLegendProps {
  tempMin: number;
  tempMax: number;
}

export function WindLegend({ tempMin, tempMax }: WindLegendProps) {
  const tempMid = (tempMin + tempMax) / 2;

  return (
    <div style={{
      position: 'absolute',
      bottom: 24,
      left: 24,
      backgroundColor: 'rgba(255,255,255,0.95)',
      backdropFilter: 'blur(4px)',
      borderRadius: 12,
      boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
      padding: 16,
      zIndex: 1000,
      minWidth: 250,
      border: '1px solid #e5e7eb'
    }}>
      <div>
        <p style={{ fontSize: 13, fontWeight: 600, color: '#1f2937', marginBottom: 12 }}>
          Température Air (°C)
        </p>
        <div style={{
          position: 'relative',
          height: 24,
          borderRadius: 6,
          overflow: 'hidden'
        }}>
          <div style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to right, #2c7bb6 0%, #abd9e9 25%, #ffffbf 50%, #fdae61 75%, #d7191c 100%)'
          }} />
        </div>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: 8
        }}>
          <span style={{ fontFamily: 'monospace', fontSize: 12, color: '#374151' }}>{tempMin.toFixed(0)}°</span>
          <span style={{ fontFamily: 'monospace', fontSize: 12, color: '#6b7280' }}>{tempMid.toFixed(0)}°</span>
          <span style={{ fontFamily: 'monospace', fontSize: 12, color: '#374151' }}>{tempMax.toFixed(0)}°</span>
        </div>
      </div>
    </div>
  );
}
