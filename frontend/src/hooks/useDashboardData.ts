import { useEffect, useState, useCallback } from "react";
import { useDataDir } from "../contexts/DataDirContext";
import { DataPoint } from "../types/DataPoint";

const API_BASE = "http://127.0.0.1:5000";
const REFRESH_INTERVAL = 10000; // 10 secondes

export function useDashboardData() {
  const { dataDir } = useDataDir();
  const [data, setData] = useState<DataPoint[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async (signal?: AbortSignal) => {
    let url = `${API_BASE}/api/data`;
    if (dataDir) {
      url += `?folder=${encodeURIComponent(dataDir)}`;
    }

    try {
      const res = await fetch(url, { signal });
      const json = await res.json();

      if (Array.isArray(json.data)) {
        setData(json.data);
      } else {
        setData([]);
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") {
        console.error("Erreur API:", e);
        setData([]);
      }
    } finally {
      setLoading(false);
    }
  }, [dataDir]);

  useEffect(() => {
    const controller = new AbortController();

    // Premier chargement
    setLoading(true);
    fetchData(controller.signal);

    // Rafraîchissement toutes les 10 secondes
    const interval = setInterval(() => {
      fetchData();
    }, REFRESH_INTERVAL);

    // Cleanup
    return () => {
      controller.abort();
      clearInterval(interval);
    };
  }, [fetchData]);

  return { data, loading };
}