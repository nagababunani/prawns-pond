import { useRef, useState } from "react";
import { Upload, AlertTriangle, CheckCircle2, Microscope, Loader2, ArrowRight, Ruler } from "lucide-react";
import { PrawnAnalysisResult } from "../types/aqua";
import { PRAWN_SAMPLES, SampleImage } from "../data/referenceData";
import { prepareFileForAnalysis, prepareUrlForAnalysis } from "../utils/imageUtils";
import { SafeImage } from "./SafeImage";

interface PrawnAnalyzerProps {
  pondId: string;
  onPondIdChange: (id: string) => void;
  latestResult: PrawnAnalysisResult | null;
  onResult: (result: PrawnAnalysisResult) => void;
  onGoToAdvisory: () => void;
}

export function PrawnAnalyzer({
  pondId,
  onPondIdChange,
  latestResult,
  onResult,
  onGoToAdvisory,
}: PrawnAnalyzerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string>(PRAWN_SAMPLES[1].url);
  const [imageLabel, setImageLabel] = useState<string>(PRAWN_SAMPLES[1].label);
  const [includeSize, setIncludeSize] = useState<boolean>(true);
  const [notes, setNotes] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preparedPayload, setPreparedPayload] = useState<{
    base64: string;
    mimeType: string;
  } | null>(null);

  const runAnalysis = async (payload: { base64: string; mimeType: string; label: string }) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/analyze/prawn", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: payload.base64,
          mimeType: payload.mimeType,
          pondId: pondId || "Pond 01",
          notes,
          includeSize,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Prawn inspection failed.");
      }
      onResult({ ...data, imageLabel: payload.label });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not analyze prawn specimen.");
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    try {
      const prepared = await prepareFileForAnalysis(file);
      setPreviewUrl(prepared.dataUrl);
      setImageLabel(file.name);
      setPreparedPayload({ base64: prepared.base64, mimeType: prepared.mimeType });
      await runAnalysis({
        base64: prepared.base64,
        mimeType: prepared.mimeType,
        label: file.name,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load image.");
    }
  };

  const handleSampleSelect = async (sample: SampleImage) => {
    setError(null);
    setPreviewUrl(sample.url);
    setImageLabel(sample.label);
    try {
      const prepared = await prepareUrlForAnalysis(sample.url);
      setPreparedPayload({ base64: prepared.base64, mimeType: prepared.mimeType });
      await runAnalysis({
        base64: prepared.base64,
        mimeType: prepared.mimeType,
        label: sample.label,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load reference specimen.");
    }
  };

  const handleAnalyzeCurrent = async () => {
    if (preparedPayload) {
      await runAnalysis({
        base64: preparedPayload.base64,
        mimeType: preparedPayload.mimeType,
        label: imageLabel,
      });
      return;
    }
    try {
      const prepared = await prepareUrlForAnalysis(previewUrl);
      setPreparedPayload({ base64: prepared.base64, mimeType: prepared.mimeType });
      await runAnalysis({
        base64: prepared.base64,
        mimeType: prepared.mimeType,
        label: imageLabel,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to read preview image.");
    }
  };

  const isHealthy = latestResult?.classification === "Healthy Prawn";
  const isWssv = latestResult?.classification === "White Spot Disease (WSSV)";
  const badgeStyle = isHealthy
    ? "text-teal-800 bg-teal-50 border-teal-200"
    : isWssv
      ? "text-rose-800 bg-rose-50 border-rose-200"
      : "text-amber-800 bg-amber-50 border-amber-200";

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <p className="text-xs font-medium text-slate-500">Module 02 · Pathology CNN Screening</p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 mt-1">
            Prawn Disease & Size Detection
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Screen prawn specimens for White Spot Syndrome (WSSV), Black Gill Disease, or Healthy status — with optional length and harvest-readiness estimation when a ruler is visible.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor="prawn-pond-id" className="text-xs text-slate-500 whitespace-nowrap">
            Pond ID
          </label>
          <input
            id="prawn-pond-id"
            type="text"
            value={pondId}
            onChange={(e) => onPondIdChange(e.target.value)}
            className="w-28 px-2.5 py-1.5 text-sm font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-700"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Specimen image & samples */}
        <div className="lg:col-span-6 space-y-5">
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="aspect-[4/3] bg-slate-100 relative overflow-hidden">
              <SafeImage
                src={previewUrl}
                alt="Prawn specimen inspection preview"
                fallbackLabel="Upload a prawn specimen photo"
                className="w-full h-full object-cover"
              />
              {loading && (
                <div className="absolute inset-0 bg-slate-900/45 flex flex-col items-center justify-center text-white">
                  <Loader2 className="w-7 h-7 animate-spin mb-2" />
                  <span className="text-sm font-medium">Inspecting shell & gills...</span>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-slate-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                <span className="truncate max-w-[260px] font-medium text-slate-800">{imageLabel}</span>
                <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={includeSize}
                    onChange={(e) => setIncludeSize(e.target.checked)}
                    className="rounded border-slate-300 text-teal-800 focus:ring-teal-700"
                  />
                  <span>Estimate size / weight</span>
                </label>
              </div>

              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional note (e.g., DOC 72, collected from east check tray)"
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-700"
              />

              <div className="flex flex-wrap gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => handleFileChange(e.target.files?.[0])}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={loading}
                  className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-md transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Upload className="w-4 h-4" />
                  Upload Photo
                </button>
                <button
                  type="button"
                  onClick={handleAnalyzeCurrent}
                  disabled={loading}
                  className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-teal-800 hover:bg-teal-900 rounded-md transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Microscope className="w-4 h-4" />
                  {loading ? "Screening..." : "Check Disease"}
                </button>
              </div>
            </div>
          </div>

          {/* 3 Reference specimens */}
          <div className="space-y-2.5">
            <h2 className="text-xs font-semibold text-slate-600">Try a Reference Specimen</h2>
            <div className="grid grid-cols-1 gap-2.5">
              {PRAWN_SAMPLES.map((sample) => {
                const selected = previewUrl === sample.url;
                return (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleSampleSelect(sample)}
                    disabled={loading}
                    className={`flex items-center gap-3 p-2.5 text-left bg-white border rounded-lg transition-colors cursor-pointer disabled:opacity-50 ${
                      selected
                        ? "border-teal-700 ring-1 ring-teal-700"
                        : "border-slate-200 hover:border-slate-400"
                    }`}
                  >
                    <SafeImage
                      src={sample.url}
                      alt={sample.label}
                      className="w-20 h-14 object-cover rounded shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900">{sample.label}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{sample.subtitle}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Results, class probabilities, size estimate */}
        <div className="lg:col-span-6 space-y-5">
          {error && (
            <div
              role="alert"
              className="p-4 bg-rose-50 border border-rose-200 rounded-lg text-sm text-rose-800 flex items-start gap-2.5"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-5">
            {!latestResult ? (
              <div className="py-10 text-center space-y-2">
                <Microscope className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-sm font-medium text-slate-700">Ready to screen specimen</p>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Place a prawn flat on a plain light background (ideally beside a ruler) and click &ldquo;Check Disease&rdquo;, or test any reference specimen.
                </p>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-500">
                      {latestResult.pondId} · Confidence {Math.round(latestResult.confidence)}%
                    </p>
                    <h2 className="text-xl font-semibold text-slate-900 mt-0.5">
                      {latestResult.classification}
                    </h2>
                  </div>
                  <div
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold border rounded-md ${badgeStyle}`}
                  >
                    {isHealthy ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5" />
                    )}
                    Severity: {latestResult.severity}
                  </div>
                </div>

                {/* Softmax probability breakdown */}
                <div className="space-y-2.5 pt-3 border-t border-slate-100">
                  <h3 className="text-xs font-semibold text-slate-700">
                    Class Probability Breakdown
                  </h3>
                  {[
                    {
                      label: "Healthy Prawn",
                      value: latestResult.probabilities.healthy,
                      color: "bg-teal-700",
                    },
                    {
                      label: "White Spot Disease (WSSV)",
                      value: latestResult.probabilities.wssv,
                      color: "bg-rose-700",
                    },
                    {
                      label: "Black Gill Disease",
                      value: latestResult.probabilities.blackGill,
                      color: "bg-amber-600",
                    },
                  ].map((row) => (
                    <div key={row.label} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-700 font-medium">{row.label}</span>
                        <span className="font-mono tabular-nums text-slate-900 font-semibold">
                          {Math.round(row.value)}%
                        </span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${row.color} transition-all duration-300`}
                          style={{ width: `${Math.max(0, Math.min(100, row.value))}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Symptoms */}
                <div className="space-y-2 pt-3 border-t border-slate-100">
                  <h3 className="text-xs font-semibold text-slate-700">Detected Visual Cues</h3>
                  <ul className="space-y-1.5 text-sm text-slate-700">
                    {latestResult.symptomsDetected.map((sym, idx) => (
                      <li key={idx} className="flex gap-2">
                        <span className="text-slate-400 select-none">•</span>
                        <span>{sym}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Action box */}
                <div
                  className={`p-3.5 border rounded-md space-y-1.5 ${
                    latestResult.quarantineUrgent
                      ? "bg-rose-50 border-rose-200"
                      : "bg-slate-50 border-slate-200"
                  }`}
                >
                  <div className="text-xs font-semibold text-slate-900">
                    {latestResult.quarantineUrgent
                      ? "Urgent Quarantine Screening Recommended"
                      : "Recommended Next Step"}
                  </div>
                  <p className="text-sm text-slate-700">{latestResult.recommendedAction}</p>
                  {latestResult.tanglishTip && (
                    <p className="text-xs text-teal-900 pt-1 border-t border-slate-200/80 mt-2">
                      Farmer note (Tanglish): {latestResult.tanglishTip}
                    </p>
                  )}
                </div>

                <p className="text-[11px] text-slate-500">
                  Screening note: Visual classification supports early farm triage. Confirm suspected viral outbreaks (especially WSSV) with an accredited PCR laboratory test.
                </p>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={onGoToAdvisory}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800 hover:text-teal-950 cursor-pointer"
                  >
                    Open Combined Feed & Alert Plan
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Bonus Module: Size & Harvest Estimation */}
          <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Ruler className="w-4 h-4 text-slate-500" />
                <h3 className="text-sm font-semibold text-slate-900">
                  Optional Growth & Size Estimation
                </h3>
              </div>
              {latestResult && (
                <span className="text-xs font-mono text-slate-600">
                  {latestResult.sizeEstimate.harvestReady}
                </span>
              )}
            </div>

            {latestResult ? (
              <>
                <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                  <div>
                    <div className="text-[11px] text-slate-500">Approx Length</div>
                    <div className="text-lg font-mono font-semibold tabular-nums text-slate-900">
                      {latestResult.sizeEstimate.lengthCm !== null
                        ? `${latestResult.sizeEstimate.lengthCm.toFixed(1)} cm`
                        : "—"}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500">Approx Weight</div>
                    <div className="text-lg font-mono font-semibold tabular-nums text-slate-900">
                      {latestResult.sizeEstimate.approxWeightG !== null
                        ? `${latestResult.sizeEstimate.approxWeightG.toFixed(1)} g`
                        : "—"}
                    </div>
                  </div>
                </div>
                <p className="text-xs text-slate-600">{latestResult.sizeEstimate.basis}</p>
              </>
            ) : (
              <p className="text-xs text-slate-500">
                Include a standard millimeter ruler next to the prawn for length, weight, and harvest-readiness estimation.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
