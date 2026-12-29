import { useState } from "react";
import { ChevronDown, Copy, Check } from "lucide-react";
import {
  COLAB_STARTER_CODE,
  MODEL_COMPARISON,
  VIVA_QUESTIONS,
} from "../data/referenceData";

export function DlBlueprintView() {
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(COLAB_STARTER_CODE);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-4">
        <p className="text-xs font-medium text-teal-800">Deep Learning Architecture & Viva Guide</p>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 mt-1">
          How to Build This as a Major Deep Learning Project
        </h1>
        <p className="text-sm text-slate-600 mt-1 max-w-3xl">
          Yes — this is a strong, practical Deep Learning major project. Instead of training one brittle model, splitting it into 2 focused vision models + 1 decision engine makes training easier, results more accurate, and your viva defense much clearer.
        </p>
      </div>

      {/* Pipeline Overview */}
      <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          {
            step: "01. Dataset & Prep",
            title: "Collect & Augment",
            text: "Gather 300–600 images per class. Apply horizontal flip, ±15° rotation, and brightness/contrast jitter for sunlight variation.",
          },
          {
            step: "02. Water CNN",
            title: "Color & Turbidity",
            text: "Train a Custom CNN or MobileNetV2 on 3 classes (Good Green, Caution Clear/Dull, Poor Brown/Scum) using 224×224 inputs.",
          },
          {
            step: "03. Disease CNN",
            title: "Transfer Learning",
            text: "Fine-tune MobileNetV2 or EfficientNetB0 on Healthy, WSSV, and Black Gill. Track WSSV Recall and Grad-CAM heatmaps.",
          },
          {
            step: "04. Advisory Layer",
            title: "Rule Engine + App",
            text: "Combine both outputs with optional pH/Ammonia inputs to generate feed-cut and quarantine advice in English/Telugu.",
          },
        ].map((item) => (
          <div key={item.step} className="p-4 bg-white border border-slate-200 rounded-lg space-y-2">
            <div className="text-xs font-mono text-teal-800">{item.step}</div>
            <h2 className="text-sm font-semibold text-slate-900">{item.title}</h2>
            <p className="text-xs text-slate-600 leading-relaxed">{item.text}</p>
          </div>
        ))}
      </section>

      {/* Model Comparison Table */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">
            Recommended CNN Backbones for Your Paper Comparison Table
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Training 2–3 models on the same split gives faculty an empirical comparison table.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium">
              <tr>
                <th className="py-2.5 px-5">Architecture</th>
                <th className="py-2.5 px-4">Parameters</th>
                <th className="py-2.5 px-4">Typical CPU Latency</th>
                <th className="py-2.5 px-4">Edge / Phone Ready</th>
                <th className="py-2.5 px-5">Recommended Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {MODEL_COMPARISON.map((row) => (
                <tr key={row.model}>
                  <td className="py-3 px-5 font-semibold text-slate-900">{row.model}</td>
                  <td className="py-3 px-4 font-mono tabular-nums">{row.params}</td>
                  <td className="py-3 px-4 font-mono tabular-nums">{row.inferenceMs}</td>
                  <td className="py-3 px-4">{row.mobileReady}</td>
                  <td className="py-3 px-5 text-slate-600">{row.bestFor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Dataset Tips + Starter Code */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-5 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">
            Dataset Plan & Evaluation Checklist
          </h2>
          <div className="space-y-3 text-sm text-slate-700">
            <div>
              <h3 className="text-xs font-semibold text-slate-900">Where to source images</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Combine public shrimp disease datasets (Kaggle, Mendeley Data) with real local aquaculture pond photos captured under morning and afternoon light. Separate train/val/test sets by pond/day to prevent data leakage.
              </p>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-slate-900">Key metrics to show faculty</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Accuracy alone is insufficient when classes are imbalanced. Report Macro F1-Score, per-class Precision/Recall (prioritize WSSV Recall), Confusion Matrix, and Grad-CAM heatmaps highlighting white spots and dark gills.
              </p>
            </div>
            <div>
              <h3 className="text-xs font-semibold text-slate-900">Realistic scope advice</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Keep Modules 1, 2, and 3 rock-solid first. Add prawn size/weight estimation only as a calibrated extension using a reference coin or millimeter ruler next to the prawn.
              </p>
            </div>
          </div>
        </section>

        <section className="lg:col-span-7 bg-slate-900 text-slate-100 border border-slate-800 rounded-lg overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-2">
            <span className="text-xs font-mono text-slate-300">
              colab_mobilenetv2_prawn_classifier.py
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <pre className="p-4 text-xs font-mono leading-relaxed overflow-x-auto text-slate-200">
            <code>{COLAB_STARTER_CODE}</code>
          </pre>
        </section>
      </div>

      {/* Interactive Viva Q&A */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">Common Viva Questions & Answers</h2>
        </div>
        <div className="divide-y divide-slate-200">
          {VIVA_QUESTIONS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  <span className="text-sm font-medium text-slate-900">{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed max-w-4xl">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
