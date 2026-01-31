import {
  LineChart,
  Line,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

interface DataPoint {
  time: string;
  direction: number;
  vitesse: number;
  temperature: number;
  humidite: number;
}

interface Props {
  data: DataPoint[];
  colWidth: number;
  labelWidth: number;
}

const LINE_CHARTS = [
  { key: "vitesse", label: "Vitesse (m/s)", color: "#10b981", bgLight: "#ecfdf5" },
  { key: "temperature", label: "Température (°C)", color: "#ea580c", bgLight: "#fff7ed" },
  { key: "humidite", label: "Humidité (%)", color: "#2563eb", bgLight: "#eff6ff", domain: [0, 100] as [number, number] },
];

const getArrowRotation = (deg: number): number => {
  return -deg + 90;
};

export function TimeSeriesCharts({ data, colWidth, labelWidth }: Props) {
  if (data.length === 0) return null;

  const chartWidth = data.length * colWidth;

  return (
    <div className="space-y-3">
      {/* Direction du vent avec flèches */}
      <div className="border border-emerald-200 rounded-lg overflow-hidden">
        <div className="flex">
          <div
            className="flex items-center justify-start px-2 text-xs font-semibold bg-emerald-100 text-emerald-800"
            style={{ width: labelWidth, minWidth: labelWidth }}
          >
            <div className="w-2 h-2 rounded-full mr-2 bg-emerald-600" />
            Direction (°)
          </div>
          <div className="flex bg-emerald-50" style={{ width: chartWidth }}>
            {data.map((d, i) => (
              <div
                key={i}
                className={`flex flex-col items-center justify-center border-r border-emerald-100 last:border-r-0 ${
                  i === 0 ? "bg-emerald-100" : ""
                }`}
                style={{ width: colWidth, minWidth: colWidth, height: 100 }}
                title={`${d.time}: ${d.direction.toFixed(0)}°`}
              >
                <div
                  className="text-emerald-600 text-2xl font-bold"
                  style={{ transform: `rotate(${getArrowRotation(d.direction)}deg)` }}
                >
                  ↑
                </div>
                <span className="text-[9px] text-emerald-700 mt-1">{Math.round(d.direction)}°</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Autres graphiques en ligne */}
      {LINE_CHARTS.map(({ key, label, color, bgLight, domain }) => (
        <div key={key} className="border border-gray-200 rounded-lg overflow-hidden">
          <div className="flex">
            <div
              className="flex items-center justify-start px-2 text-xs font-semibold"
              style={{ 
                width: labelWidth, 
                minWidth: labelWidth,
                backgroundColor: bgLight,
                color: color,
              }}
            >
              <div className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: color }} />
              {label}
            </div>
            <div className="bg-gray-50" style={{ width: chartWidth, height: 100 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data} margin={{ top: 10, right: 10, left: 35, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#d1d5db" vertical={false} />
                  <YAxis
                    domain={domain || ["auto", "auto"]}
                    tick={{ fontSize: 9, fill: "#374151" }}
                    tickLine={false}
                    axisLine={{ stroke: "#9ca3af" }}
                    width={35}
                    orientation="left"
                  />
                  <Tooltip
                    contentStyle={{ 
                      fontSize: 11, 
                      border: `2px solid ${color}`,
                      backgroundColor: "#ffffff",
                      color: "#1f2937",
                      borderRadius: 6,
                      padding: "8px 12px"
                    }}
                    formatter={(value: number) => [`${value.toFixed(1)}`, label]}
                    labelStyle={{ display: "none" }}
                    separator=": "
                  />
                  <Line
                    type="monotone"
                    dataKey={key}
                    stroke={color}
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}