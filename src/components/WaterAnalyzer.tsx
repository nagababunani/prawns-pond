import { useRef, useState } from "react";
import { Upload, AlertTriangle, CheckCircle2, Droplets, Loader2, ArrowRight } from "lucide-react";
import { WaterAnalysisResult, WaterColorMetrics } from "../types/aqua";
import { WATER_SAMPLES, SampleImage } from "../data/referenceData";
import { prepareFileForAnalysis, prepareUrlForAnalysis } from "../utils/imageUtils";
import { SafeImage } from "./SafeImage";

interface WaterAnalyzerProps {
  pondId: string;
  onPondIdChange: (id: string) => void;
  latestResult: WaterAnalysisResult | null;
  onResult: (result: WaterAnalysisResult) => void;
  onGoToAdvisory: () => void;
}

export function WaterAnalyzer({
  pondId,
  onPondIdChange,
  latestResult,
  onResult,
  onGoToAdvisory,
}: WaterAnalyzerProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string>(WATER_SAMPLES[0].url);
  const [imageLabel, setImageLabel] = useState<string>(WATER_SAMPLES[0].label);
  const [notes, setNotes] = useState<string>("");
  const [colorMetrics, setColorMetrics] = useState<WaterColorMetrics | null>(
    latestResult?.colorMetrics ?? null
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preparedPayload, setPreparedPayload] = useState<{
    base64: string;
    mimeType: string;
  } | null>(null);

  const runAnalysis = async (payload: {
    base64: string;
    mimeType: string;
    metrics: WaterColorMetrics;
    label: string;
  }) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/analyze/water", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: payload.base64,
          mimeType: payload.mimeType,
          pondId: pondId || "Pond 01",
          notes,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Water analysis failed.");
      }
      onResult({
        ...data,
        colorMetrics: payload.metrics,
        imageLabel: payload.label,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not analyze image.");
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
      setColorMetrics(prepared.colorMetrics);
      setPreparedPayload({ base64: prepared.base64, mimeType: prepared.mimeType });
      await runAnalysis({
        base64: prepared.base64,
        mimeType: prepared.mimeType,
        metrics: prepared.colorMetrics,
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
      setColorMetrics(prepared.colorMetrics);
      setPreparedPayload({ base64: prepared.base64, mimeType: prepared.mimeType });
      await runAnalysis({
        base64: prepared.base64,
        mimeType: prepared.mimeType,
        metrics: prepared.colorMetrics,
        label: sample.label,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to prepare sample.");
    }
  };

  const handleAnalyzeCurrent = async () => {
    if (preparedPayload && colorMetrics) {
      await runAnalysis({
        base64: preparedPayload.base64,
        mimeType: preparedPayload.mimeType,
        metrics: colorMetrics,
        label: imageLabel,
      });
      return;
    }
    try {
      const prepared = await prepareUrlForAnalysis(previewUrl);
      setColorMetrics(prepared.colorMetrics);
      setPreparedPayload({ base64: prepared.base64, mimeType: prepared.mimeType });
      await runAnalysis({
        base64: prepared.base64,
        mimeType: prepared.mimeType,
        metrics: prepared.colorMetrics,
        label: imageLabel,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to read preview image.");
    }
  };

  const statusTone =
    latestResult?.status === "Good"
      ? "text-teal-800 bg-teal-50 border-teal-200"
      : latestResult?.status === "Poor"
        ? "text-rose-800 bg-rose-50 border-rose-200"
        : "text-amber-800 bg-amber-50 border-amber-200";

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <p className="text-xs font-medium text-slate-500">Module 01 · Computer Vision</p>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 mt-1">
            Water Colour & Quality Analysis
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl">
            Upload a daylight pond surface photo or test a reference pond image to inspect phytoplankton tone, scum, and dissolved oxygen risk.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor="water-pond-id" className="text-xs text-slate-500 whitespace-nowrap">
            Pond ID
          </label>
          <input
            id="water-pond-id"
            type="text"
            value={pondId}
            onChange={(e) => onPondIdChange(e.target.value)}
            className="w-28 px-2.5 py-1.5 text-sm font-mono bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-700"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left column: Image input & reference samples */}
        <div className="lg:col-span-6 space-y-5">
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="aspect-[4/3] bg-slate-100 relative overflow-hidden">
              <SafeImage
                src={previewUrl}
                alt="Pond water surface preview"
                fallbackLabel="Upload a pond water photo"
                className="w-full h-full object-cover"
              />
              {loading && (
                <div className="absolute inset-0 bg-slate-900/45 flex flex-col items-center justify-center text-white">
                  <Loader2 className="w-7 h-7 animate-spin mb-2" />
                  <span className="text-sm font-medium">Analyzing water surface...</span>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-slate-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                <span className="truncate max-w-[260px] font-medium text-slate-800">{imageLabel}</span>
                <span className="font-mono text-slate-500">JPEG · Max 10 MB</span>
              </div>

              <div>
                <label htmlFor="water-notes" className="sr-only">
                  Optional field note
                </label>
                <input
                  id="water-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional note (e.g., morning check after rain, aerators off)"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-700"
                />
              </div>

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
                  <Droplets className="w-4 h-4" />
                  {loading ? "Analyzing..." : "Analyze Water"}
                </button>
              </div>
            </div>
          </div>

          {/* Built-in real reference ponds */}
          <div className="space-y-2.5">
            <h2 className="text-xs font-semibold text-slate-600">Try a Reference Pond Photo</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {WATER_SAMPLES.map((sample) => {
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
                      className="w-16 h-12 object-cover rounded shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900 truncate">
                        {sample.label}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                        {sample.subtitle}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right column: CV Color Features + AI Diagnostic Result */}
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

          {/* Primary analysis card */}
          <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-5">
            {!latestResult ? (
              <div className="py-10 text-center space-y-2">
                <Droplets className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="text-sm font-medium text-slate-700">Ready to inspect pond water</p>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Click &ldquo;Analyze Water&rdquo;, upload a pond photo, or select one of the reference ponds to run live visual classification.
                </p>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-slate-500">
                      {latestResult.pondId} · Visual Water Classification
                    </p>
                    <h2 className="text-xl font-semibold text-slate-900 mt-0.5">
                      {latestResult.waterClass}
                    </h2>
                  </div>
                  <div
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold border rounded-md ${statusTone}`}
                  >
                    {latestResult.status === "Good" ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5" />
                    )}
                    {latestResult.status}
                  </div>
                </div>

                {/* Tabular metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
                  <div>
                    <div className="text-[11px] text-slate-500">Confidence</div>
                    <div className="text-lg font-mono font-semibold tabular-nums text-slate-900">
                      {Math.round(latestResult.confidence)}%
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500">DO Risk</div>
                    <div className="text-sm font-semibold text-slate-900 mt-1">
                      {latestResult.estimatedDoRisk}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500">Ammonia Risk</div>
                    <div className="text-sm font-semibold text-slate-900 mt-1">
                      {latestResult.estimatedAmmoniaRisk}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500">Feed Change</div>
                    <div className="text-lg font-mono font-semibold tabular-nums text-slate-900">
                      {latestResult.feedAdjustmentPct === 0
                        ? "0%"
                        : `${latestResult.feedAdjustmentPct}%`}
                    </div>
                  </div>
                </div>

                <div className="space-y-2 pt-3 border-t border-slate-100">
                  <h3 className="text-xs font-semibold text-slate-700">Visual Observations</h3>
                  <ul className="space-y-1.5 text-sm text-slate-700">
                    {latestResult.observations.map((obs, idx) => (
                      <li key={idx} className="flex gap-2">
                        <span className="text-slate-400 select-none">•</span>
                        <span>{obs}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-md space-y-1.5">
                  <div className="text-xs font-semibold text-slate-800">Immediate Action</div>
                  <p className="text-sm text-slate-700">{latestResult.immediateAction}</p>
                  <p className="text-xs text-slate-600">{latestResult.exchangeRecommendation}</p>
                  {latestResult.tanglishTip && (
                    <p className="text-xs text-teal-900 pt-1 border-t border-slate-200 mt-2">
                      Farmer note (Tanglish): {latestResult.tanglishTip}
                    </p>
                  )}
                </div>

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

          {/* Client-side OpenCV-style pixel color extractor */}
          <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Pixel Color Features (Preprocessing Layer)
                </h3>
                <p className="text-xs text-slate-500">
                  Central 60% crop sampled directly on device via HTML5 Canvas
                </p>
              </div>
              {colorMetrics && (
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className="w-6 h-6 rounded border border-slate-300"
                    style={{ backgroundColor: colorMetrics.hex }}
                    aria-label={`Average color ${colorMetrics.hex}`}
                  />
                  <span className="text-xs font-mono text-slate-700">{colorMetrics.hex}</span>
                </div>
              )}
            </div>

            {colorMetrics ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
                <div>
                  <div className="text-[11px] text-slate-500">Avg RGB</div>
                  <div className="text-xs font-mono font-medium tabular-nums text-slate-900 mt-0.5">
                    {colorMetrics.avgR}, {colorMetrics.avgG}, {colorMetrics.avgB}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">Hue Angle</div>
                  <div className="text-xs font-mono font-medium tabular-nums text-slate-900 mt-0.5">
                    {colorMetrics.hueDeg}°
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">Saturation</div>
                  <div className="text-xs font-mono font-medium tabular-nums text-slate-900 mt-0.5">
                    {colorMetrics.saturationPct}%
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-500">G / R Ratio</div>
                  <div className="text-xs font-mono font-medium tabular-nums text-slate-900 mt-0.5">
                    {colorMetrics.greenRedRatio.toFixed(2)}×
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 pt-1">
                Analyze or select an image to extract its real average RGB, HSV hue, and green-to-red reflectance ratio.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
