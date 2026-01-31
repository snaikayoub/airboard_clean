import { useState } from "react";
import { motion } from "motion/react";
import { LayoutDashboard, Wind, Sun, Moon, FolderOpen, Clock, Calendar } from "lucide-react";
import { useTheme } from "./ThemeContext";
import { Button } from "./ui/button";
import { useDataDir } from "../contexts/DataDirContext";

type Page = "dashboard" | "map";

interface TopBarProps {
  currentPage: Page | string;
  onNavigate: (page: Page | string) => void;
  lastMeasurement?: {
    time: string;
    date: string;
  } | null;
}

export default function TopBar({ currentPage, onNavigate, lastMeasurement }: TopBarProps) {
  const { theme, toggleTheme } = useTheme();
  const { dataDir, setDataDir } = useDataDir();
  const [fileInputRef, setFileInputRef] = useState<HTMLInputElement | null>(null);

  const handleFolderSelect = async () => {
    if ("showDirectoryPicker" in window) {
      try {
        const directoryHandle = await (window as any).showDirectoryPicker();
        setDataDir(directoryHandle.name);
      } catch {}
    } else if (fileInputRef) {
      fileInputRef.click();
    }
  };

  const navItems = [
    { label: "Dashboard", page: "dashboard" as const, icon: LayoutDashboard },
    { label: "WindMap", page: "map" as const, icon: Wind },
  ];

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="fixed top-0 left-0 right-0 h-16 bg-emerald-500 shadow-md flex items-center justify-between px-4 z-40"
    >
      {/* Logo */}
      <motion.div
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        onClick={() => onNavigate("dashboard")}
        className="flex items-center gap-2 cursor-pointer"
      >
        <div className="h-9 w-9 rounded-full bg-white flex items-center justify-center shadow">
          <Wind size={20} className="text-emerald-600" />
        </div>
        <span className="text-xl font-extrabold tracking-tight text-gray-900">
          AirBoard
        </span>
      </motion.div>

      {/* Navigation */}
      <nav className="flex items-center gap-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.page;
          return (
            <motion.button
              key={item.page}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onNavigate(item.page)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                isActive
                  ? "bg-white text-emerald-700 shadow-md font-bold"
                  : "text-gray-900 hover:bg-emerald-400"
              }`}
            >
              <Icon size={18} />
              <span className="text-sm font-medium">{item.label}</span>
            </motion.button>
          );
        })}
      </nav>

      {/* Dernière mesure + Sélecteur dossier */}
      <div className="flex items-center gap-4">
        {/* Dernière mesure */}
        {lastMeasurement && (
          <div className="flex items-center gap-3 px-3 py-1.5 bg-white rounded-lg shadow">
            <div className="flex items-center gap-1.5 text-gray-700">
              <Calendar size={14} className="text-emerald-600" />
              <span className="text-xs font-medium">{lastMeasurement.date}</span>
            </div>
            <div className="w-px h-4 bg-gray-300" />
            <div className="flex items-center gap-1.5 text-gray-700">
              <Clock size={14} className="text-emerald-600" />
              <span className="text-xs font-mono font-semibold">{lastMeasurement.time}</span>
            </div>
          </div>
        )}

        {/* Sélecteur dossier */}
        <input
          type="file"
          ref={(el) => setFileInputRef(el)}
          style={{ display: "none" }}
          {...({ webkitdirectory: "", directory: "" } as any)}
          multiple
        />
        <Button
          variant="outline"
          size="sm"
          className="flex items-center gap-2 bg-white border-gray-300 hover:bg-gray-100 text-gray-700"
          onClick={handleFolderSelect}
        >
          <FolderOpen className="h-4 w-4 text-emerald-600" />
          <span className="text-xs max-w-[120px] truncate">
            {dataDir || "Dossier..."}
          </span>
        </Button>

        {dataDir && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setDataDir(null)}
            className="text-gray-900 hover:text-red-600 hover:bg-red-100 px-2"
          >
            ✕
          </Button>
        )}

        {/* Theme toggle */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={toggleTheme}
          className="p-2 rounded-lg bg-white hover:bg-gray-100 transition-colors shadow"
        >
          {theme === "light" ? (
            <Moon size={18} className="text-gray-700" />
          ) : (
            <Sun size={18} className="text-yellow-500" />
          )}
        </motion.button>
      </div>
    </motion.header>
  );
}