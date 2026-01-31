import { WindRoseChart } from "./WindRoseChart";
import { DataPoint } from "../../types/DataPoint";

interface LeftPanelProps {
  latestData: DataPoint | null;
  loading: boolean;
}

const getDirectionText = (deg: number): string => {
  const dirs = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
  return dirs[Math.round(deg / 22.5) % 16];
};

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

export function LeftPanel({ latestData, loading }: LeftPanelProps) {
  return (
    <div className="h-full flex flex-col gap-2">
      {/* Rose des vents */}
      <div className="bg-white rounded-xl shadow border border-gray-200 p-3">
        <h3 className="text-xs font-semibold text-emerald-700 mb-1 text-center">
          Rose des vents
        </h3>
        <div className="h-[140px] flex items-center justify-center">
          {loading ? (
            <span className="text-xs text-gray-500">Chargement…</span>
          ) : latestData ? (
            <WindRoseChart direction={latestData.wind_dir} speed={latestData.wind_speed} />
          ) : (
            <span className="text-xs text-gray-500">Aucune donnée</span>
          )}
        </div>
      </div>

      {/* Métriques actuelles */}
      <div className="bg-white rounded-xl shadow border border-gray-200 overflow-hidden flex-1">
        <div className="bg-emerald-600 px-3 py-1.5">
          <h3 className="text-xs font-semibold text-white">Mesures actuelles</h3>
        </div>
        {latestData ? (
          <div className="divide-y divide-gray-200 text-sm">
            <div className="flex justify-between px-3 py-2 bg-gray-50">
              <span className="text-gray-600">Direction</span>
              <span className="font-bold text-emerald-700">
                {latestData.wind_dir.toFixed(0)}° {getDirectionText(latestData.wind_dir)}
              </span>
            </div>
            <div className="flex justify-between px-3 py-2">
              <span className="text-gray-600">Vitesse</span>
              <span className="font-bold text-emerald-700">{latestData.wind_speed.toFixed(1)} m/s</span>
            </div>
            <div className="flex justify-between px-3 py-2 bg-gray-50">
              <span className="text-gray-600">Température</span>
              <span className="font-bold text-orange-600">{latestData.temperature.toFixed(1)} °C</span>
            </div>
            <div className="flex justify-between px-3 py-2">
              <span className="text-gray-600">Humidité</span>
              <span className="font-bold text-blue-600">{latestData.humidity.toFixed(0)} %</span>
            </div>
            <div className="flex justify-between items-center px-3 py-2 bg-gray-50">
              <span className="text-gray-600">Scénario</span>
              <span
                style={{
                  ...getScenarioStyle(latestData.scenario),
                  padding: "2px 10px",
                  borderRadius: "4px",
                  fontSize: "12px",
                }}
              >
                {latestData.scenario ?? "—"}
              </span>
            </div>
          </div>
        ) : (
          <div className="p-3 text-center text-gray-500 text-xs">
            {loading ? "Chargement…" : "Aucune donnée"}
          </div>
        )}
      </div>
    </div>
  );
}