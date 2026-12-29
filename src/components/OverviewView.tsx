import { ArrowRight, Trash2 } from "lucide-react";
import {
  AppTab,
  InspectionLogEntry,
  PrawnAnalysisResult,
  WaterAnalysisResult,
} from "../types/aqua";
import { PRAWN_SAMPLES, WATER_SAMPLES } from "../data/referenceData";
import { PondParameters } from "../utils/advisoryEngine";
import { SafeImage } from "./SafeImage";
import { SmartAdvisoryPanel } from "./SmartAdvisoryPanel";

interface OverviewViewProps {
  waterResult: WaterAnalysisResult | null;
  prawnResult: PrawnAnalysisResult | null;
  params: PondParameters;
  onParamsChange: (next: PondParameters) => void;
  history: InspectionLogEntry[];
  onClearHistory: () => void;
  onNavigate: (tab: AppTab) => void;
}

export function OverviewView({
  waterResult,
  prawnResult,
  params,
  onParamsChange,
  history,
  onClearHistory,
  onNavigate,
}: OverviewViewProps) {
  return (
    <div className="space-y-8">
      {/* Compact Hero Header */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between gap-6 py-2">
          <div className="space-y-3">
            <p className="text-xs font-medium text-teal-800">
              AI Based Smart Aquaculture Management System
            </p>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 leading-tight [text-wrap:balance]">
              Water color analysis, prawn disease screening, and smart feed advice in one lab workspace.
            </h1>
            <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
              Designed as a modular 3-part Deep Learning major project: inspect pond water surfaces, screen prawns for White Spot (WSSV) or Black Gill disease, and combine both predictions into practical daily pond actions.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate("water")}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Run Water Check
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate("prawn")}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Run Disease Check
            </button>
            <button
              type="button"
              onClick={() => onNavigate("blueprint")}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Read DL Blueprint
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right: Balanced hero visual collage */}
        <div className="lg:col-span-5 grid grid-cols-2 gap-3">
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col">
            <div className="flex-1 min-h-[150px] overflow-hidden bg-slate-100">
              <SafeImage
                src={WATER_SAMPLES[0].url}
                alt="Healthy jade-green aquaculture pond"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-2.5 border-t border-slate-100">
              <div className="text-xs font-semibold text-slate-900 truncate">Module 01 · Water</div>
              <div className="text-[11px] text-slate-500 truncate">Color & turbidity check</div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col">
            <div className="flex-1 min-h-[150px] overflow-hidden bg-slate-100">
              <SafeImage
                src={PRAWN_SAMPLES[1].url}
                alt="Prawn specimen showing WSSV white spots"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-2.5 border-t border-slate-100">
              <div className="text-xs font-semibold text-slate-900 truncate">Module 02 · Pathology</div>
              <div className="text-[11px] text-slate-500 truncate">WSSV, Black Gill & Healthy</div>
            </div>
          </div>
        </div>
      </section>

      {/* Honest DL Project Verdict answering the user's question */}
      <section className="bg-white border border-slate-200 rounded-lg p-5">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <p className="text-xs font-medium text-slate-500">Project Evaluation · Deep Learning Fit</p>
            <h2 className="text-lg font-semibold text-slate-900">
              Strong Major-Project Scope — Especially When Built as 3 Clean Modules
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              This is an excellent Deep Learning project because it moves beyond a single-class toy CNN into a practical multi-model workflow: Module 1 classifies macro pond water color and texture, Module 2 uses transfer learning (MobileNetV2 / EfficientNetB0) for fine-grained pathology cues (white spots & gill darkening), and Module 3 turns predictions into farmer-ready feed and aeration actions. Keep optional size estimation as a stretch goal unless you standardize photos with a ruler.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("blueprint")}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start"
          >
            View Models & Viva Q&A
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </section>

      {/* 3-Module Architecture Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => onNavigate("water")}
          className="text-left p-5 bg-white border border-slate-200 hover:border-teal-700 rounded-lg transition-colors cursor-pointer flex flex-col justify-between gap-4"
        >
          <div className="space-y-2">
            <div className="text-xs font-mono text-slate-500">01 · Water Colour Analysis</div>
            <h3 className="text-base font-semibold text-slate-900">
              Good / Caution / Poor Classification
            </h3>
            <p className="text-sm text-slate-600">
              Detects balanced phytoplankton vs murky algal blooms, extracts live RGB/HSV color metrics, and flags DO or ammonia risk.
            </p>
          </div>
          <div className="text-xs font-semibold text-teal-800 flex items-center gap-1">
            {waterResult ? `Last result: ${waterResult.status}` : "Open analyzer"}
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("prawn")}
          className="text-left p-5 bg-white border border-slate-200 hover:border-teal-700 rounded-lg transition-colors cursor-pointer flex flex-col justify-between gap-4"
        >
          <div className="space-y-2">
            <div className="text-xs font-mono text-slate-500">02 · Prawn Disease Detection</div>
            <h3 className="text-base font-semibold text-slate-900">
              WSSV · Black Gill · Healthy
            </h3>
            <p className="text-sm text-slate-600">
              Inspects carapace spots and gill darkening with class probability breakdowns, severity rating, and optional size estimation.
            </p>
          </div>
          <div className="text-xs font-semibold text-teal-800 flex items-center gap-1">
            {prawnResult ? `Last result: ${prawnResult.classification}` : "Open detector"}
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </button>

        <a
          href="#smart-advisory"
          className="text-left p-5 bg-white border border-slate-200 hover:border-teal-700 rounded-lg transition-colors flex flex-col justify-between gap-4"
        >
          <div className="space-y-2">
            <div className="text-xs font-mono text-slate-500">03 · Smart Suggestion System</div>
            <h3 className="text-base font-semibold text-slate-900">
              Feed & Water Exchange Plan
            </h3>
            <p className="text-sm text-slate-600">
              Combines both AI scan outputs with optional ammonia, pH, and check-tray readings to advise feed cuts and quarantine steps.
            </p>
          </div>
          <div className="text-xs font-semibold text-teal-800 flex items-center gap-1">
            Adjust pond inputs below
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </a>
      </section>

      {/* Live Module 3: Smart Advisory Panel */}
      <SmartAdvisoryPanel
        waterResult={waterResult}
        prawnResult={prawnResult}
        params={params}
        onParamsChange={onParamsChange}
        onGoToWater={() => onNavigate("water")}
        onGoToPrawn={() => onNavigate("prawn")}
      />

      {/* Saved Inspection History */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Recent Pond Inspection Log</h2>
            <p className="text-xs text-slate-500">
              Saved locally in this browser for quick demo comparisons
            </p>
          </div>
          {history.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-rose-700 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear log
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No scans recorded yet. Run a Water Check or Disease Check to start logging results.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium">
                <tr>
                  <th className="py-2.5 px-5">Pond</th>
                  <th className="py-2.5 px-4">Module</th>
                  <th className="py-2.5 px-4">Result</th>
                  <th className="py-2.5 px-4">Confidence</th>
                  <th className="py-2.5 px-4">Sample</th>
                  <th className="py-2.5 px-5 text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {history.map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-5 font-mono font-medium text-slate-900">
                      {entry.pondId}
                    </td>
                    <td className="py-3 px-4 capitalize">{entry.type}</td>
                    <td className="py-3 px-4 font-semibold text-slate-900">
                      <span
                        className={
                          entry.severity === "critical"
                            ? "text-rose-700"
                            : entry.severity === "caution"
                              ? "text-amber-700"
                              : "text-teal-800"
                        }
                      >
                        {entry.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums">
                      {Math.round(entry.confidence)}%
                    </td>
                    <td className="py-3 px-4 truncate max-w-[200px] text-slate-600">
                      {entry.label}
                    </td>
                    <td className="py-3 px-5 text-right font-mono text-slate-500 whitespace-nowrap">
                      {new Date(entry.timestamp).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
