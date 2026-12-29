import { WaterColorMetrics } from "../types/aqua";

export interface PreparedImagePayload {
  base64: string;
  mimeType: string;
  dataUrl: string;
  width: number;
  height: number;
  colorMetrics: WaterColorMetrics;
}

function rgbToHsv(r: number, g: number, b: number): { h: number; s: number; v: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;

  let h = 0;
  if (delta !== 0) {
    if (max === rn) {
      h = 60 * (((gn - bn) / delta) % 6);
    } else if (max === gn) {
      h = 60 * ((bn - rn) / delta + 2);
    } else {
      h = 60 * ((rn - gn) / delta + 4);
    }
  }
  if (h < 0) h += 360;

  const s = max === 0 ? 0 : (delta / max) * 100;
  const v = max * 100;
  return { h: Math.round(h), s: Math.round(s), v: Math.round(v) };
}

function componentToHex(c: number): string {
  const hex = Math.max(0, Math.min(255, Math.round(c))).toString(16);
  return hex.length === 1 ? `0${hex}` : hex;
}

function extractColorMetrics(canvas: HTMLCanvasElement): WaterColorMetrics {
  const sampleCanvas = document.createElement("canvas");
  const sampleSize = 64;
  sampleCanvas.width = sampleSize;
  sampleCanvas.height = sampleSize;
  const sCtx = sampleCanvas.getContext("2d");
  if (!sCtx) {
    return {
      avgR: 0,
      avgG: 0,
      avgB: 0,
      hex: "#000000",
      hueDeg: 0,
      saturationPct: 0,
      brightnessPct: 0,
      greenRedRatio: 1,
    };
  }

  // Sample central 60% crop to focus on pond water / specimen and minimize edge sky/tray bias
  const sx = canvas.width * 0.2;
  const sy = canvas.height * 0.25;
  const sw = canvas.width * 0.6;
  const sh = canvas.height * 0.55;
  sCtx.drawImage(canvas, sx, sy, sw, sh, 0, 0, sampleSize, sampleSize);

  const imgData = sCtx.getImageData(0, 0, sampleSize, sampleSize).data;
  let rSum = 0;
  let gSum = 0;
  let bSum = 0;
  const count = sampleSize * sampleSize;

  for (let i = 0; i < imgData.length; i += 4) {
    rSum += imgData[i];
    gSum += imgData[i + 1];
    bSum += imgData[i + 2];
  }

  const avgR = Math.round(rSum / count);
  const avgG = Math.round(gSum / count);
  const avgB = Math.round(bSum / count);
  const { h, s, v } = rgbToHsv(avgR, avgG, avgB);
  const greenRedRatio = Number((avgG / Math.max(avgR, 1)).toFixed(2));

  return {
    avgR,
    avgG,
    avgB,
    hex: `#${componentToHex(avgR)}${componentToHex(avgG)}${componentToHex(avgB)}`,
    hueDeg: h,
    saturationPct: s,
    brightnessPct: v,
    greenRedRatio,
  };
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load image for analysis."));
    img.src = src;
  });
}

async function renderToPayload(img: HTMLImageElement): Promise<PreparedImagePayload> {
  const maxEdge = 1200;
  const scale = Math.min(1, maxEdge / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
  const width = Math.max(1, Math.round((img.naturalWidth || 800) * scale));
  const height = Math.max(1, Math.round((img.naturalHeight || 600) * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas context unavailable in this browser.");
  }
  ctx.drawImage(img, 0, 0, width, height);

  const colorMetrics = extractColorMetrics(canvas);
  const mimeType = "image/jpeg";
  const dataUrl = canvas.toDataURL(mimeType, 0.86);
  const base64 = dataUrl.split(",")[1] ?? "";

  return { base64, mimeType, dataUrl, width, height, colorMetrics };
}

export async function prepareFileForAnalysis(file: File): Promise<PreparedImagePayload> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);
    return await renderToPayload(img);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function prepareUrlForAnalysis(url: string): Promise<PreparedImagePayload> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Could not fetch reference image.");
  }
  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  try {
    const img = await loadImageElement(objectUrl);
    return await renderToPayload(img);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
