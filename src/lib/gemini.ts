import { GoogleGenAI } from "@google/genai";

export function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

export function parseDataUrl(dataUrl: string): {
  mimeType: string;
  data: string;
} | null {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) return null;
  return { mimeType: match[1], data: match[2] };
}

const VISION_MODELS = [
  "gemini-2.5-flash",
  "gemini-3.5-flash-lite",
  "gemini-2.0-flash",
];

function isFallbackEligible(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes("503") ||
    msg.includes("UNAVAILABLE") ||
    msg.includes("429") ||
    msg.includes("RESOURCE_EXHAUSTED") ||
    msg.includes("404") ||
    msg.includes("NOT_FOUND") ||
    msg.includes("high demand") ||
    msg.includes("no longer available")
  );
}

export async function generateJsonWithFallback(
  ai: GoogleGenAI,
  contents: Parameters<GoogleGenAI["models"]["generateContent"]>[0]["contents"]
): Promise<{ text: string; model: string }> {
  let lastError: unknown = null;

  for (const model of VISION_MODELS) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config: { responseMimeType: "application/json" },
      });
      if (response.text) {
        return { text: response.text, model };
      }
    } catch (err) {
      lastError = err;
      if (isFallbackEligible(err)) {
        await new Promise((r) => setTimeout(r, 400));
        continue;
      }
      throw err;
    }
  }

  throw lastError ?? new Error("All Gemini models are currently unavailable");
}
