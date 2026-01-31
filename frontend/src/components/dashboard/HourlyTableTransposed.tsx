import { DataPoint } from "../../types/DataPoint";

interface Props {
  data: DataPoint[];
  colWidth: number;
  labelWidth: number;
}

export function HourlyTableTransposed({ data, colWidth, labelWidth }: Props) {
  const getScenarioStyle = (scenario?: string): React.CSSProperties => {
    switch (scenario) {
      case "S3":
        return { backgroundColor: "#ef4444", color: "#ffffff", fontWeight: "bold" };
      case "S2":
        return { backgroundColor: "#f97316", color: "#ffffff", fontWeight: "bold" };
      case "S1":
        return { backgroundColor: "#22c55e", color: "#ffffff", fontWeight: "bold" };
      default:
        return { backgroundColor: "#9ca3af", color: "#ffffff", fontWeight: "bold" };
    }
  };

  const rows = [
    {
      label: "Heure",
      render: (d: DataPoint) => (
        <span style={{ fontWeight: 600, color: "#1f2937" }}>{d.time}</span>
      ),
    },
    {
      label: "Vitesse (m/s)",
      render: (d: DataPoint) => (
        <span style={{ color: "#374151" }}>{d.wind_speed.toFixed(1)}</span>
      ),
    },
    {

      label: "Direction (°)",
      render: (d: DataPoint) => (
        <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "2px", color: "#059669" }}>
          <span style={{ transform: `rotate(${90 - d.wind_dir}deg)`, display: "inline-block" }}>
            ↑
          </span>
          {Math.round(d.wind_dir)}
        </span>
      ),
    },

    {
      label: "Temp. (°C)",
      render: (d: DataPoint) => (
        <span style={{ color: "#ea580c", fontWeight: 500 }}>
          {d.temperature.toFixed(1)}
        </span>
      ),
    },
    {
      label: "Humid. (%)",
      render: (d: DataPoint) => (
        <span style={{ color: "#2563eb", fontWeight: 500 }}>
          {Math.round(d.humidity)}
        </span>
      ),
    },
    {
      label: "Scénario",
      render: (d: DataPoint) => (
        <span
          style={{
            ...getScenarioStyle(d.scenario),
            padding: "2px 8px",
            borderRadius: "4px",
            fontSize: "10px",
          }}
        >
          {d.scenario ?? "—"}
        </span>
      ),
    },
  ];

  return (
    <table style={{ fontSize: "12px", borderCollapse: "collapse" }}>
      <tbody>
        {rows.map((row) => (
          <tr key={row.label} style={{ borderBottom: "1px solid #e5e7eb" }}>
            <td
              style={{
                position: "sticky",
                left: 0,
                zIndex: 10,
                backgroundColor: "#4ade80",
                color: "#1f2937",
                padding: "6px 8px",
                fontWeight: 600,
                whiteSpace: "nowrap",
                width: labelWidth,
                minWidth: labelWidth,
              }}
            >
              {row.label}
            </td>
            {data.map((d, i) => (
              <td
                key={i}
                style={{
                  padding: "6px 4px",
                  textAlign: "center",
                  whiteSpace: "nowrap",
                  backgroundColor: i === 0 ? "#ecfdf5" : "#ffffff",
                  fontWeight: i === 0 ? "bold" : "normal",
                  width: colWidth,
                  minWidth: colWidth,
                }}
              >
                {row.render(d)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}