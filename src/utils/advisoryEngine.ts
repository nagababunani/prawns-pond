import {
  PrawnAnalysisResult,
  SmartAdvisoryOutput,
  WaterAnalysisResult,
} from "../types/aqua";

export interface PondParameters {
  ammoniaPpm: number;
  phLevel: number;
  dayOfCulture: number;
  leftoverFeedTray: boolean;
}

export function buildSmartAdvisory(
  water: WaterAnalysisResult | null,
  prawn: PrawnAnalysisResult | null,
  params: PondParameters
): SmartAdvisoryOutput {
  const hasWssv = prawn?.classification === "White Spot Disease (WSSV)";
  const hasBlackGill = prawn?.classification === "Black Gill Disease";
  const isWaterPoor = water?.status === "Poor";
  const isWaterCaution = water?.status === "Caution";
  const highAmmonia = params.ammoniaPpm >= 0.5;
  const badPh = params.phLevel < 7.5 || params.phLevel > 8.5;

  const rationale: string[] = [];

  if (water) {
    rationale.push(`Water visual status: ${water.status} (${water.waterClass}).`);
  } else {
    rationale.push("No water photo scanned yet — using manual pond readings.");
  }

  if (prawn) {
    rationale.push(`Prawn screening: ${prawn.classification} (${prawn.severity} severity).`);
  } else {
    rationale.push("No prawn photo scanned yet — run Disease Check to refine biosecurity plan.");
  }

  if (highAmmonia) {
    rationale.push(`Measured ammonia (${params.ammoniaPpm.toFixed(2)} ppm) exceeds safe 0.50 ppm threshold.`);
  }
  if (badPh) {
    rationale.push(`Pond pH (${params.phLevel.toFixed(1)}) is outside the optimal 7.5–8.5 range.`);
  }
  if (params.leftoverFeedTray) {
    rationale.push("Uneaten feed observed on check tray indicates feeding stress or excess organic load.");
  }

  // Critical path: WSSV detected OR (Poor water + Black Gill / High Ammonia)
  if (hasWssv) {
    return {
      alertLevel: "Critical",
      headline: "Stop feeding immediately and isolate affected pond.",
      tanglishSummary:
        "White Spot (WSSV) lakshanalu kanipinchayi. Feed ventane aapandi, pond ni quarantine chesi PCR lab test cheyinchandi.",
      feedPlan: {
        label: "Pause Feed (24–48 hrs)",
        adjustmentPct: -100,
        detail:
          "Halt pellet feeding to prevent ammonia spikes and avoid stressing infected stock. Re-check check trays after 24 hours.",
      },
      waterPlan: {
        exchangePct: "0% Unfiltered Exchange",
        aeration: "Continuous 24/7 Maximum",
        detail:
          "Do NOT discharge pond water into neighboring farm canals before chlorination/disinfection to prevent viral spread.",
      },
      biosecuritySteps: [
        "Restrict nets, cast trays, and footwear strictly to this pond.",
        "Collect 5–10 symptomatic prawns for rapid PCR confirmation test.",
        "Monitor morning dissolved oxygen before sunrise and prepare emergency harvest plan if mortality rises.",
      ],
      rationale,
    };
  }

  if (hasBlackGill && (isWaterPoor || highAmmonia)) {
    return {
      alertLevel: "Critical",
      headline: "Black Gill stress compounded by poor water quality.",
      tanglishSummary:
        "Black Gill mariyu bad water kalisi danger ga undi. Feed 75% thagginchandi, ventane 25–30% water exchange + continuous aeration cheyandi.",
      feedPlan: {
        label: "Cut Feed by 75%",
        adjustmentPct: -75,
        detail:
          "Severe gill fouling reduces oxygen uptake during digestion. Offer minimal Vitamin-C enriched ration only on active trays.",
      },
      waterPlan: {
        exchangePct: "25%–30% Bottom Flush",
        aeration: "Continuous Paddle-Wheel",
        detail:
          "Replace murky bottom water using treated reservoir water and apply pond-bottom probiotics to lower organic sludge.",
      },
      biosecuritySteps: [
        "Inspect aerator positioning to sweep sludge away from feeding zones.",
        "Re-test TAN / ammonia and alkalinity within 12 hours.",
        "Verify gill condition on 10 fresh random prawns every morning.",
      ],
      rationale,
    };
  }

  // Warning path: Black Gill alone, Poor water, High Ammonia, or Caution combinations
  if (hasBlackGill || isWaterPoor || highAmmonia || (isWaterCaution && params.leftoverFeedTray)) {
    const cutPct = isWaterPoor || highAmmonia || hasBlackGill ? -50 : -25;
    return {
      alertLevel: "Warning",
      headline: isWaterPoor
        ? "Poor water color detected — reduce feed load and flush pond."
        : hasBlackGill
          ? "Black Gill signs found — improve bottom hygiene and oxygenation."
          : "Elevated pond stress — trim feed and stabilize water parameters.",
      tanglishSummary: highAmmonia
        ? "Ammonia ekkuva undi, ee roju feed 50% thagginchandi mariyu water exchange + aeration penchandi."
        : isWaterPoor
          ? "Water quality bad undi, ee roju feed 50% thagginchandi mariyu treated water 20–25% exchange cheyandi."
          : "Prawn gills lo stress kanipisthundi. Feed thagginchi aeration & probiotics vadandi.",
      feedPlan: {
        label: `Reduce Feed by ${Math.abs(cutPct)}%`,
        adjustmentPct: cutPct,
        detail: params.leftoverFeedTray
          ? "Check tray still shows leftover pellets; skip the next midday meal and resume reduced ration at dusk."
          : "Cut daily ration temporarily to lower uneaten organic decay and keep dissolved oxygen stable overnight.",
      },
      waterPlan: {
        exchangePct: "20%–25% Treated Exchange",
        aeration: "Run Extra 4 hrs Overnight",
        detail: badPh
          ? "Correct pH drift gradually toward 7.8–8.2 using agricultural lime (low pH) or molasses/probiotic buffer (high pH)."
          : "Focus exchange from the deepest bottom drain to remove algal scum and suspended solids.",
      },
      biosecuritySteps: [
        "Re-scan pond water color tomorrow morning at the same sunlight angle.",
        "Dose recommended water-column probiotics after exchange completes.",
        "Check dissolved oxygen at 5:00 AM before sunrise feeding.",
      ],
      rationale,
    };
  }

  // Caution path: minor water caution or pH drift
  if (isWaterCaution || badPh || params.leftoverFeedTray) {
    return {
      alertLevel: "Warning",
      headline: "Mild water fluctuation — adjust feeding lightly and monitor.",
      tanglishSummary:
        "Water konchem dull ga undi. Feed 25% thagginchi pH & check tray ni observe cheyandi.",
      feedPlan: {
        label: "Reduce Feed by 25%",
        adjustmentPct: -25,
        detail: "Slightly trim today's feeding until water color returns to stable jade-green/brownish-green.",
      },
      waterPlan: {
        exchangePct: "10%–15% Top-Up",
        aeration: "Standard + Peak Night Run",
        detail: "Maintain steady circulation to prevent algal stratification during hot afternoons.",
      },
      biosecuritySteps: [
        "Verify check-tray consumption 2 hours after each meal.",
        "Re-capture water photo after 24 hours to confirm visual recovery.",
      ],
      rationale,
    };
  }

  // Normal optimal path
  const docNote =
    params.dayOfCulture >= 95
      ? "Late DOC cycle: monitor FCR and sample prawn weights weekly for harvest timing."
      : "Maintain balanced feeding schedule and inspect check trays daily.";

  return {
    alertLevel: "Normal",
    headline: "Optimal pond condition — maintain standard feeding schedule.",
    tanglishSummary:
      "Water & prawns bagunnayi. Regular feed schedule continue cheyandi, weekly check tray & weight sample teesukondi.",
    feedPlan: {
      label: "100% Normal Ration",
      adjustmentPct: 0,
      detail: docNote,
    },
    waterPlan: {
      exchangePct: "5%–10% Routine Top-Up",
      aeration: "Standard Schedule",
      detail: "Keep pH steady (7.5–8.5) and run paddle wheels during low-oxygen pre-dawn hours.",
    },
    biosecuritySteps: [
      "Log weekly pond water and random prawn sample photos for growth tracking.",
      "Keep foot-bath and net disinfectant stations active at pond dikes.",
    ],
    rationale,
  };
}
