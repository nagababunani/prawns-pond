import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BASE64_LENGTH = 14 * 1024 * 1024; // ~10MB binary decoded

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured on the server.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

function validateImagePayload(body: unknown): {
  imageBase64: string;
  mimeType: string;
  pondId: string;
  notes: string;
} {
  if (!body || typeof body !== "object") {
    throw Object.assign(new Error("Invalid JSON request body."), { status: 400 });
  }
  const payload = body as Record<string, unknown>;
  const rawBase64 = typeof payload.imageBase64 === "string" ? payload.imageBase64.trim() : "";
  const mimeType = typeof payload.mimeType === "string" ? payload.mimeType.trim() : "";

  if (!rawBase64 || !mimeType) {
    throw Object.assign(new Error("Image data and MIME type are required."), { status: 400 });
  }
  if (!ALLOWED_MIME_TYPES.has(mimeType)) {
    throw Object.assign(new Error("Only JPEG, PNG, and WebP images are supported."), { status: 400 });
  }

  // Strip optional data URL prefix safely
  const cleaned = rawBase64.includes(",") ? rawBase64.split(",").pop() ?? "" : rawBase64;
  if (!cleaned || cleaned.length > MAX_BASE64_LENGTH) {
    throw Object.assign(new Error("Image size exceeds the 10 MB limit."), { status: 400 });
  }

  const pondId =
    typeof payload.pondId === "string" ? payload.pondId.trim().slice(0, 40) : "Pond 01";
  const notes =
    typeof payload.notes === "string" ? payload.notes.trim().slice(0, 240) : "";

  return { imageBase64: cleaned, mimeType, pondId, notes };
}

function mapGeminiError(error: unknown): { status: number; message: string } {
  const err = error as { status?: number; code?: number; message?: string };
  const rawStatus = Number(err?.status ?? err?.code ?? 0);
  const message = err?.message || "Analysis request failed.";

  if (rawStatus === 400 && /API_KEY_INVALID/i.test(message)) {
    return {
      status: 400,
      message: "Invalid Gemini API key. Check your key in Settings > Secrets.",
    };
  }
  if (rawStatus === 403 || /PERMISSION_DENIED/i.test(message)) {
    return {
      status: 403,
      message: "API key permission denied. Check your key in Settings > Secrets.",
    };
  }
  if (rawStatus === 429 || /RESOURCE_EXHAUSTED/i.test(message)) {
    return {
      status: 429,
      message: "API rate limit reached. Please wait a moment and try again.",
    };
  }
  if (message.includes("GEMINI_API_KEY is not configured")) {
    return {
      status: 500,
      message: "Server Gemini API key is missing. Configure GEMINI_API_KEY in Settings > Secrets.",
    };
  }
  if (rawStatus >= 400 && rawStatus < 500) {
    return { status: rawStatus, message };
  }
  return { status: 500, message: `Analysis failed: ${message}` };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "15mb" }));

  // Health endpoint
  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  // Module 1: Water Colour & Quality Analysis
  app.post("/api/analyze/water", async (req, res) => {
    try {
      const { imageBase64, mimeType, pondId, notes } = validateImagePayload(req.body);
      const ai = getGeminiClient();

      const prompt = [
        `Inspect this aquaculture shrimp pond water photograph (Pond: ${pondId}).`,
        notes ? `Farmer note: ${notes}` : "",
        "Classify the visual water quality strictly as Good, Caution, or Poor.",
        "Evaluate water color (e.g., jade-green balanced phytoplankton vs murky dark brown/red algal crash vs overly clear), visible surface foam/scum, turbidity, and implied dissolved oxygen and ammonia risks.",
        "If the image is NOT pond water or is unclear, return status Caution and note the limitation clearly in observations.",
        "Keep every text field concise, factual, and farmer-friendly.",
      ]
        .filter(Boolean)
        .join(" ");

      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        system_instruction:
          "You are an expert aquaculture water-quality specialist assisting prawn (Litopenaeus vannamei and tiger shrimp) farmers. Return calibrated, honest visual assessments strictly adhering to the JSON schema.",
        input: [
          {
            type: "image",
            mime_type: mimeType,
            data: imageBase64,
          },
          {
            type: "text",
            text: prompt,
          },
        ],
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              status: {
                type: "string",
                enum: ["Good", "Caution", "Poor"],
                description: "Overall visual pond water quality category.",
              },
              waterClass: {
                type: "string",
                description: "Short visual classification label, e.g. Balanced Green Bloom or Heavy Brown Scum.",
              },
              dominantTone: {
                type: "string",
                description: "Observed surface hue, e.g. Jade Green, Murky Red-Brown, Pale Gray.",
              },
              confidence: {
                type: "number",
                description: "Visual assessment confidence percentage from 0 to 100.",
              },
              estimatedDoRisk: {
                type: "string",
                enum: ["Low", "Moderate", "High"],
                description: "Estimated risk of low dissolved oxygen based on water color and scum.",
              },
              estimatedAmmoniaRisk: {
                type: "string",
                enum: ["Low", "Moderate", "High"],
                description: "Estimated risk of elevated ammonia/organic load.",
              },
              turbidityLevel: {
                type: "string",
                enum: ["Optimal", "Low", "High"],
                description: "Visual turbidity estimate.",
              },
              observations: {
                type: "array",
                items: { type: "string" },
                description: "2 to 4 concise visual findings observed in the photo.",
              },
              feedAdjustmentPct: {
                type: "integer",
                description: "Suggested feed percentage change: 0, -25, -50, or -100.",
              },
              immediateAction: {
                type: "string",
                description: "One practical immediate action for the farmer.",
              },
              exchangeRecommendation: {
                type: "string",
                description: "Specific water exchange or aeration guidance.",
              },
              tanglishTip: {
                type: "string",
                description: "Short 1-sentence farmer tip in natural romanized Telugu (Tanglish).",
              },
            },
            required: [
              "status",
              "waterClass",
              "dominantTone",
              "confidence",
              "estimatedDoRisk",
              "estimatedAmmoniaRisk",
              "turbidityLevel",
              "observations",
              "feedAdjustmentPct",
              "immediateAction",
              "exchangeRecommendation",
              "tanglishTip",
            ],
          },
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: "Model returned an empty response. Please try another image." });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json({
        ...parsed,
        pondId,
        analyzedAt: new Date().toISOString(),
      });
    } catch (error) {
      const mapped = mapGeminiError(error);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // Module 2: Prawn Disease Detection & Size Estimation
  app.post("/api/analyze/prawn", async (req, res) => {
    try {
      const { imageBase64, mimeType, pondId, notes } = validateImagePayload(req.body);
      const includeSize = Boolean((req.body as Record<string, unknown>)?.includeSize ?? true);
      const ai = getGeminiClient();

      const prompt = [
        `Examine this prawn/shrimp inspection photograph (Pond: ${pondId}).`,
        notes ? `Farmer note: ${notes}` : "",
        "Classify the specimen into one of: 'Healthy Prawn', 'White Spot Disease (WSSV)', 'Black Gill Disease', or 'Other Stress / Inconclusive'.",
        "Look closely for circular white calcareous spots embedded on the carapace or abdomen (WSSV), darkened brown/black melanized gills along the lower carapace side (Black Gill Disease), or clean translucent shell and gills (Healthy Prawn).",
        "Provide realistic normalized class probabilities across healthy, wssv, and blackGill that sum to 100.",
        includeSize
          ? "Also estimate approximate body length in cm and approximate weight in grams ONLY if a ruler/scale or clear specimen proportion is visible; otherwise set lengthCm/approxWeightG to null and explain in basis."
          : "Set sizeEstimate.lengthCm and approxWeightG to null with basis 'Size estimation disabled for this scan'.",
      ]
        .filter(Boolean)
        .join(" ");

      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        system_instruction:
          "You are a veterinary aquaculture pathologist analyzing shrimp/prawn photos for farm screening. Never invent symptoms not visible in the image, and clearly remind farmers to confirm critical viral cases with PCR lab testing.",
        input: [
          {
            type: "image",
            mime_type: mimeType,
            data: imageBase64,
          },
          {
            type: "text",
            text: prompt,
          },
        ],
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              classification: {
                type: "string",
                enum: [
                  "Healthy Prawn",
                  "White Spot Disease (WSSV)",
                  "Black Gill Disease",
                  "Other Stress / Inconclusive",
                ],
              },
              severity: {
                type: "string",
                enum: ["None", "Mild", "Moderate", "Severe"],
              },
              confidence: {
                type: "number",
                description: "Primary prediction confidence percentage (0 to 100).",
              },
              probabilities: {
                type: "object",
                properties: {
                  healthy: { type: "number" },
                  wssv: { type: "number" },
                  blackGill: { type: "number" },
                },
                required: ["healthy", "wssv", "blackGill"],
              },
              symptomsDetected: {
                type: "array",
                items: { type: "string" },
                description: "2 to 4 concrete visual findings on the shell, abdomen, or gills.",
              },
              quarantineUrgent: {
                type: "boolean",
              },
              recommendedAction: {
                type: "string",
                description: "Concise clinical and pond management next step.",
              },
              tanglishTip: {
                type: "string",
                description: "Short 1-sentence farmer guidance in natural romanized Telugu (Tanglish).",
              },
              sizeEstimate: {
                type: "object",
                properties: {
                  lengthCm: { type: ["number", "null"] },
                  approxWeightG: { type: ["number", "null"] },
                  harvestReady: {
                    type: "string",
                    enum: ["Ready (~25g+)", "Growing (12–24g)", "Juvenile (<12g)", "Scale Needed"],
                  },
                  basis: { type: "string" },
                },
                required: ["lengthCm", "approxWeightG", "harvestReady", "basis"],
              },
            },
            required: [
              "classification",
              "severity",
              "confidence",
              "probabilities",
              "symptomsDetected",
              "quarantineUrgent",
              "recommendedAction",
              "tanglishTip",
              "sizeEstimate",
            ],
          },
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({ error: "Model returned an empty response. Please try another image." });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json({
        ...parsed,
        pondId,
        analyzedAt: new Date().toISOString(),
      });
    } catch (error) {
      const mapped = mapGeminiError(error);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // Mount Vite middleware in dev, or serve static dist in production
  const isProd = process.env.NODE_ENV === "production";
  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.use((_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AquaSense server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
