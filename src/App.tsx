/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from "react";
import {
  AppTab,
  InspectionLogEntry,
  PrawnAnalysisResult,
  WaterAnalysisResult,
} from "./types/aqua";
import { PondParameters } from "./utils/advisoryEngine";
import { Header } from "./components/Header";
import { OverviewView } from "./components/OverviewView";
import { WaterAnalyzer } from "./components/WaterAnalyzer";
import { PrawnAnalyzer } from "./components/PrawnAnalyzer";
import { DlBlueprintView } from "./components/DlBlueprintView";

const HISTORY_STORAGE_KEY = "aquasense_inspection_history_v1";

function loadHistory(): InspectionLogEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 20) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>("overview");
  const [pondId, setPondId] = useState<string>("Pond 01");
  const [waterResult, setWaterResult] = useState<WaterAnalysisResult | null>(null);
  const [prawnResult, setPrawnResult] = useState<PrawnAnalysisResult | null>(null);
  const [history, setHistory] = useState<InspectionLogEntry[]>(() => loadHistory());
  const [params, setParams] = useState<PondParameters>({
    ammoniaPpm: 0.2,
    phLevel: 8.0,
    dayOfCulture: 68,
    leftoverFeedTray: false,
  });

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  const appendLog = (entry: InspectionLogEntry) => {
    setHistory((prev) => [entry, ...prev].slice(0, 20));
  };

  const handleWaterResult = (result: WaterAnalysisResult) => {
    setWaterResult(result);
    appendLog({
      id: `w-${Date.now()}`,
      type: "water",
      pondId: result.pondId,
      label: result.imageLabel || "Pond photo",
      status: `${result.status} · ${result.waterClass}`,
      severity:
        result.status === "Good" ? "good" : result.status === "Poor" ? "critical" : "caution",
      confidence: result.confidence,
      summary: result.immediateAction,
      timestamp: result.analyzedAt,
    });
  };

  const handlePrawnResult = (result: PrawnAnalysisResult) => {
    setPrawnResult(result);
    appendLog({
      id: `p-${Date.now()}`,
      type: "prawn",
      pondId: result.pondId,
      label: result.imageLabel || "Prawn specimen",
      status: result.classification,
      severity:
        result.classification === "Healthy Prawn"
          ? "good"
          : result.classification === "White Spot Disease (WSSV)"
            ? "critical"
            : "caution",
      confidence: result.confidence,
      summary: result.recommendedAction,
      timestamp: result.analyzedAt,
    });
  };

  const handleGoToAdvisory = () => {
    setActiveTab("overview");
    setTimeout(() => {
      document.getElementById("smart-advisory")?.scrollIntoView({ behavior: "smooth" });
    }, 60);
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      <Header
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onQuickScan={() => setActiveTab(activeTab === "water" ? "prawn" : "water")}
      />

      <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-8">
        {activeTab === "overview" && (
          <OverviewView
            waterResult={waterResult}
            prawnResult={prawnResult}
            params={params}
            onParamsChange={setParams}
            history={history}
            onClearHistory={handleClearHistory}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === "water" && (
          <WaterAnalyzer
            pondId={pondId}
            onPondIdChange={setPondId}
            latestResult={waterResult}
            onResult={handleWaterResult}
            onGoToAdvisory={handleGoToAdvisory}
          />
        )}

        {activeTab === "prawn" && (
          <PrawnAnalyzer
            pondId={pondId}
            onPondIdChange={setPondId}
            latestResult={prawnResult}
            onResult={handlePrawnResult}
            onGoToAdvisory={handleGoToAdvisory}
          />
        )}

        {activeTab === "blueprint" && <DlBlueprintView />}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-8">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>AquaSense — AI Based Smart Aquaculture Management System</span>
          <span>For farm screening support; confirm critical viral outbreaks via PCR testing.</span>
        </div>
      </footer>
    </div>
  );
}
