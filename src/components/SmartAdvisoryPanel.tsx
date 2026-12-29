import { useState } from "react";
import { AlertTriangle, CheckCircle2, ShieldAlert, SlidersHorizontal } from "lucide-react";
import { PrawnAnalysisResult, WaterAnalysisResult } from "../types/aqua";
import { buildSmartAdvisory, PondParameters } from "../utils/advisoryEngine";

interface SmartAdvisoryPanelProps {
  waterResult: WaterAnalysisResult | null;
  prawnResult: PrawnAnalysisResult | null;
  params: PondParameters;
  onParamsChange: (next: PondParameters) => void;
  onGoToWater: () => void;
  onGoToPrawn: () => void;
}

export function SmartAdvisoryPanel({
  waterResult,
  prawnResult,
  params,
  onParamsChange,
  onGoToWater,
  onGoToPrawn,
}: SmartAdvisoryPanelProps) {
  const [lang, setLang] = useState<"en" | "te">("en");
  const advisory = buildSmartAdvisory(waterResult, prawnResult, params);

  const alertStyles =
    advisory.alertLevel === "Critical"
      ? "bg-rose-50 border-rose-200 text-rose-900"
      : advisory.alertLevel === "Warning"
        ? "bg-amber-50 border-amber-200 text-amber-900"
        : "bg-teal-50 border-teal-200 text-teal-900";

  return (
    <section
      id="smart-advisory"
      className="bg-white border border-slate-200 rounded-lg overflow-hidden"
    >
      <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-slate-500">Module 03 · Decision Rule Engine</p>
          <h2 className="text-xl font-semibold text-slate-900 mt-0.5">
            Smart Feed & Alert Suggestion System
          </h2>
        </div>

        {/* Interactive language toggle button group */}
        <div
          className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-md self-start sm:self-auto"
          role="group"
          aria-label="Advisory language"
        >
          <button
            type="button"
            onClick={() => setLang("en")}
            className={`px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              lang === "en"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => setLang("te")}
            className={`px-3 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              lang === "te"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Telugu-English
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        {/* Left: Pond Inputs & Current Module Signals */}
        <div className="lg:col-span-5 p-5 space-y-5 bg-slate-50/60">
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
              Active Inputs
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <button
                type="button"
                onClick={onGoToWater}
                className="p-2.5 bg-white border border-slate-200 hover:border-teal-700 rounded-md text-left transition-colors cursor-pointer"
              >
                <div className="text-slate-500">Water Scan</div>
                <div className="font-semibold text-slate-900 mt-0.5">
                  {waterResult ? waterResult.status : "Not scanned"}
                </div>
              </button>
              <button
                type="button"
                onClick={onGoToPrawn}
                className="p-2.5 bg-white border border-slate-200 hover:border-teal-700 rounded-md text-left transition-colors cursor-pointer"
              >
                <div className="text-slate-500">Prawn Scan</div>
                <div className="font-semibold text-slate-900 mt-0.5 truncate">
                  {prawnResult ? prawnResult.classification.replace(" (WSSV)", "") : "Not scanned"}
                </div>
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <label htmlFor="ammonia-slider" className="font-medium text-slate-700">
                  Measured Ammonia (NH3/TAN)
                </label>
                <span
                  className={`font-mono font-semibold tabular-nums ${
                    params.ammoniaPpm >= 0.5 ? "text-rose-700" : "text-slate-900"
                  }`}
                >
                  {params.ammoniaPpm.toFixed(2)} ppm
                </span>
              </div>
              <input
                id="ammonia-slider"
                type="range"
                min="0"
                max="2"
                step="0.05"
                value={params.ammoniaPpm}
                onChange={(e) =>
                  onParamsChange({ ...params, ammoniaPpm: Number(e.target.value) })
                }
                className="w-full accent-teal-800 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] font-mono text-slate-500">
                <span>0.00</span>
                <span>Safe &lt; 0.50</span>
                <span>2.00</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <label htmlFor="ph-slider" className="font-medium text-slate-700">
                  Pond Water pH
                </label>
                <span
                  className={`font-mono font-semibold tabular-nums ${
                    params.phLevel < 7.5 || params.phLevel > 8.5
                      ? "text-amber-700"
                      : "text-slate-900"
                  }`}
                >
                  {params.phLevel.toFixed(1)}
                </span>
              </div>
              <input
                id="ph-slider"
                type="range"
                min="6.0"
                max="9.5"
                step="0.1"
                value={params.phLevel}
                onChange={(e) =>
                  onParamsChange({ ...params, phLevel: Number(e.target.value) })
                }
                className="w-full accent-teal-800 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] font-mono text-slate-500">
                <span>6.0</span>
                <span>Optimal 7.5–8.5</span>
                <span>9.5</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <label htmlFor="doc-slider" className="font-medium text-slate-700">
                  Day of Culture (DOC)
                </label>
                <span className="font-mono font-semibold tabular-nums text-slate-900">
                  Day {params.dayOfCulture}
                </span>
              </div>
              <input
                id="doc-slider"
                type="range"
                min="1"
                max="140"
                step="1"
                value={params.dayOfCulture}
                onChange={(e) =>
                  onParamsChange({ ...params, dayOfCulture: Number(e.target.value) })
                }
                className="w-full accent-teal-800 cursor-pointer"
              />
            </div>

            <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer select-none pt-1">
              <input
                type="checkbox"
                checked={params.leftoverFeedTray}
                onChange={(e) =>
                  onParamsChange({ ...params, leftoverFeedTray: e.target.checked })
                }
                className="rounded border-slate-300 text-teal-800 focus:ring-teal-700"
              />
              <span>Uneaten feed left on check tray after 2 hours</span>
            </label>
          </div>
        </div>

        {/* Right: Generated Advisory Plan */}
        <div className="lg:col-span-7 p-5 space-y-5">
          <div className={`p-4 border rounded-md flex items-start gap-3 ${alertStyles}`}>
            {advisory.alertLevel === "Critical" ? (
              <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
            ) : advisory.alertLevel === "Warning" ? (
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
            )}
            <div className="space-y-1">
              <div className="text-xs font-semibold">Alert Level: {advisory.alertLevel}</div>
              <p className="text-sm font-medium">
                {lang === "te" ? advisory.tanglishSummary : advisory.headline}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 border border-slate-200 rounded-md space-y-1.5">
              <div className="text-xs text-slate-500">Feed Adjustment</div>
              <div className="text-lg font-semibold font-mono tabular-nums text-slate-900">
                {advisory.feedPlan.label}
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {advisory.feedPlan.detail}
              </p>
            </div>

            <div className="p-4 border border-slate-200 rounded-md space-y-1.5">
              <div className="text-xs text-slate-500">Water Exchange & Aeration</div>
              <div className="text-lg font-semibold text-slate-900">
                {advisory.waterPlan.exchangePct}
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {advisory.waterPlan.aeration}. {advisory.waterPlan.detail}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-slate-700">Action Checklist</h3>
            <ul className="space-y-1.5 text-sm text-slate-700">
              {advisory.biosecuritySteps.map((step, i) => (
                <li key={i} className="flex gap-2">
                  <span className="font-mono text-xs text-slate-400 mt-0.5">0{i + 1}.</span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-3 border-t border-slate-100">
            <p className="text-[11px] font-medium text-slate-500 mb-1">Reasoning basis</p>
            <p className="text-xs text-slate-600">{advisory.rationale.join(" · ")}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
