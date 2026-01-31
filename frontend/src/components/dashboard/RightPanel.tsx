import { HourlyTableTransposed } from "./HourlyTableTransposed";
import { TimeSeriesCharts } from "./TimeSeriesCharts";
import { DataPoint } from "../../types/DataPoint";

interface RightPanelProps {
  data: DataPoint[];
  loading: boolean;
}

export function RightPanel({ data, loading }: RightPanelProps) {
  const chartData = data.map((d) => ({
    time: d.time,
    direction: d.wind_dir,
    vitesse: d.wind_speed,
    temperature: d.temperature,
    humidite: d.humidity,
    scenario: d.scenario,
  }));

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-white rounded-xl border border-gray-200">
        <span className="text-gray-500">Chargement des données…</span>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="h-full flex items-center justify-center bg-white rounded-xl border border-gray-200">
        <span className="text-gray-500">Aucune donnée disponible</span>
      </div>
    );
  }

  const colWidth = 50;
  const labelWidth = 100;

  return (
    <div className="h-full bg-white rounded-xl shadow border border-gray-200">
      {/* Tableau */}
      <HourlyTableTransposed data={data} colWidth={colWidth} labelWidth={labelWidth} />

      {/* Graphiques */}
      <div className="p-3 border-t border-gray-200 bg-white">
        <TimeSeriesCharts data={chartData} colWidth={colWidth} labelWidth={labelWidth} />
      </div>
    </div>
  );
}