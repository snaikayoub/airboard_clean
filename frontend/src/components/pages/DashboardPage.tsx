import { useMemo } from "react";
import TopBar from "../TopBar";
import { LeftPanel } from "../dashboard/LeftPanel";
import { RightPanel } from "../dashboard/RightPanel";
import { useDashboardData } from "../../hooks/useDashboardData";

interface DashboardPageProps {
  onNavigate?: (page: string) => void;
}

export default function DashboardPage({ onNavigate }: DashboardPageProps) {
  const { data, loading } = useDashboardData();

  const displayData = useMemo(() => {
    if (!Array.isArray(data) || data.length === 0) return [];
    return data.slice(0, 60);
  }, [data]);

  const latestData = displayData.length > 0 ? displayData[0] : null;

  const lastMeasurement = latestData
    ? { time: latestData.time || "--:--", date: latestData.date || "--/--/----" }
    : null;

  // Calcul de la largeur totale pour le scroll
  const colWidth = 50;
  const labelWidth = 100;
  const rightPanelWidth = labelWidth + displayData.length * colWidth + 40; // +40 pour padding

  return (
    <div className="min-h-screen bg-gray-100">
      {/* TopBar fixe */}
      <TopBar
        currentPage="dashboard"
        onNavigate={onNavigate || (() => {})}
        lastMeasurement={lastMeasurement}
      />

      {/* Conteneur scrollable horizontalement */}
      <div className="pt-16 h-screen overflow-x-auto overflow-y-hidden">
        <div className="flex gap-3 p-3 h-[calc(100vh-64px)]" style={{ minWidth: 225 + rightPanelWidth + 24 }}>
          {/* LeftPanel fixe */}
          <div className="w-[225px] flex-shrink-0 sticky left-3 z-10">
            <LeftPanel latestData={latestData} loading={loading} />
          </div>

          {/* RightPanel */}
          <div style={{ width: rightPanelWidth }} className="flex-shrink-0">
            <RightPanel data={displayData} loading={loading} />
          </div>
        </div>
      </div>
    </div>
  );
}