import { NextRequest, NextResponse } from "next/server";
import { STAYS } from "@/data/stays";
import { getGeminiClient, generateJsonWithFallback } from "@/lib/gemini";

export async function POST(req: NextRequest) {
  try {
    const { query } = (await req.json()) as { query?: string };
    const trimmed = (query ?? "").trim();
    if (!trimmed) {
      return NextResponse.json({ matches: [], summary: null });
    }

    const ai = getGeminiClient();

    if (ai) {
      try {
        const catalogSummary = STAYS.map((s) => ({
          id: s.id,
          title: s.title,
          location: s.location,
          category: s.category,
          vibeTags: s.vibeTags,
          description: s.description,
        }));

        const { text } = await generateJsonWithFallback(
          ai,
          `You are StayShop AI's Vibe Matcher. Match the user's mood/aesthetic query "${trimmed}" against these stays:\n${JSON.stringify(catalogSummary)}\n\nReturn JSON with: { "summary": string, "matches": [{ "stayId": string, "reason": string }] } ordered best-first (max 3).`
        );

        const parsed = JSON.parse(text);
        return NextResponse.json({ ...parsed, mode: "gemini-live" });
      } catch {
        // Fall through to deterministic vibe matcher on API error
      }
    }

    // Deterministic fallback when GEMINI_API_KEY is not configured
    const words = trimmed.toLowerCase().split(/\s+/).filter(Boolean);
    const scored = STAYS.map((stay) => {
      const haystack = [
        stay.title,
        stay.location,
        stay.category,
        stay.description,
        ...stay.vibeTags,
      ]
        .join(" ")
        .toLowerCase();
      const hits = words.filter((w) => haystack.includes(w));
      return { stay, score: hits.length, hits };
    }).sort((a, b) => b.score - a.score);

    const top = scored.filter((s) => s.score > 0).slice(0, 3);
    const finalList = top.length > 0 ? top : scored.slice(0, 2);

    return NextResponse.json({
      mode: "demo-fallback",
      summary: `AI Vibe Match for "${trimmed}" (${finalList.length} curated stays matched — add GEMINI_API_KEY for live semantic ranking).`,
      matches: finalList.map(({ stay, hits }) => ({
        stayId: stay.id,
        reason:
          hits.length > 0
            ? `Matches your vibe (${hits.join(", ")}) with ${stay.rooms.length} shoppable room(s).`
            : `Closest aesthetic match in ${stay.category} by ${stay.hostName}.`,
      })),
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to run vibe search" },
      { status: 500 }
    );
  }
}
