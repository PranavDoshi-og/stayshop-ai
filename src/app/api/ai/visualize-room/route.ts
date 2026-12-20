import { NextRequest, NextResponse } from "next/server";
import { STAYS, PRODUCTS } from "@/data/stays";
import {
  getGeminiClient,
  parseDataUrl,
  generateJsonWithFallback,
} from "@/lib/gemini";

export async function POST(req: NextRequest) {
  try {
    const { stayId, userRoomNote, budgetLimit, userImageDataUrl } =
      (await req.json()) as {
        stayId?: string;
        userRoomNote?: string;
        budgetLimit?: number;
        userImageDataUrl?: string;
      };

    const stay = STAYS.find((s) => s.id === stayId) ?? STAYS[0];
    const stayProductIds = Array.from(
      new Set(
        stay.rooms.flatMap((r) => r.hotspots.map((h) => h.productId))
      )
    );
    const stayProducts = stayProductIds
      .map((id) => PRODUCTS[id])
      .filter(Boolean);

    const ai = getGeminiClient();
    const parsedImage = userImageDataUrl
      ? parseDataUrl(userImageDataUrl)
      : null;

    if (ai) {
      try {
        const parts: Array<
          | { inlineData: { mimeType: string; data: string } }
          | { text: string }
        > = [];
        if (parsedImage) {
          parts.push({
            inlineData: {
              mimeType: parsedImage.mimeType,
              data: parsedImage.data,
            },
          });
        }
        parts.push({
          text: `You are StayShop's AI Interior Restyler. A guest loved "${stay.title}" (${stay.location}) and wants to bring its look into their own room.\nGuest notes: "${userRoomNote || "Standard apartment bedroom/living space"}"\nBudget limit: $${budgetLimit || 1500}\nAvailable products from this stay: ${JSON.stringify(
            stayProducts.map((p) => ({
              id: p.id,
              name: p.name,
              brand: p.brand,
              price: p.price,
              dimensions: p.dimensions,
            }))
          )}\n\nReturn JSON: { "headline": string, "stylingPlan": string, "lightingTip": string, "recommendedProductIds": string[] } keeping the bundle under or near the budget.`,
        });

        const { text } = await generateJsonWithFallback(ai, parts);

        const parsed = JSON.parse(text);
        return NextResponse.json({ ...parsed, mode: "gemini-live" });
      } catch {
        // Fall through to deterministic adaptation
      }
    }

    // Deterministic budget-aware adaptation
    const maxBudget = budgetLimit || 1200;
    const sorted = [...stayProducts].sort((a, b) => a.price - b.price);
    const picked: typeof stayProducts = [];
    let running = 0;
    for (const p of sorted) {
      if (running + p.price <= maxBudget || picked.length === 0) {
        picked.push(p);
        running += p.price;
      }
    }

    return NextResponse.json({
      mode: "demo-fallback",
      headline: `Adapted "${stay.title}" for Your Space`,
      stylingPlan: `Based on your room note ("${
        userRoomNote || "Cozy apartment refresh"
      }"), start with tactile anchor pieces from ${stay.hostName}'s stay—combining warm ambient lighting with breathable natural textures—while staying within your $${maxBudget.toLocaleString()} budget.`,
      lightingTip:
        "Layer a 2700K warm table lamp at eye level instead of overhead bulbs to recreate the stay's evening glow.",
      recommendedProductIds: picked.map((p) => p.id),
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to generate room adaptation" },
      { status: 500 }
    );
  }
}
