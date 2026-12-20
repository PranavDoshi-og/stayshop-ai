import { NextRequest, NextResponse } from "next/server";
import { PRODUCTS } from "@/data/stays";
import {
  getGeminiClient,
  parseDataUrl,
  generateJsonWithFallback,
} from "@/lib/gemini";

export interface ScannedItem {
  label: string;
  brandOrStyle: string;
  category: "Bedding" | "Lighting" | "Furniture" | "Kitchen" | "Decor" | "Rug";
  estimatedPrice: number;
  box_2d?: [number, number, number, number];
  x: number;
  y: number;
  confidence: number;
  matchedProductId?: string | null;
}

export async function POST(req: NextRequest) {
  try {
    const { imageDataUrl, roomName } = (await req.json()) as {
      imageDataUrl?: string;
      roomName?: string;
    };

    const catalogList = Object.values(PRODUCTS).map((p) => ({
      id: p.id,
      name: p.name,
      brand: p.brand,
      category: p.category,
      price: p.price,
    }));

    const ai = getGeminiClient();
    const parsedImage = imageDataUrl ? parseDataUrl(imageDataUrl) : null;

    if (ai && parsedImage) {
      try {
        const { text, model } = await generateJsonWithFallback(ai, [
          {
            inlineData: {
              mimeType: parsedImage.mimeType,
              data: parsedImage.data,
            },
          },
          {
            text: `You are an interior design & e-commerce visual scanner. Carefully inspect this "${
              roomName || "room"
            }" photo and identify 4 to 6 distinct, clearly visible furniture, lighting, rug, bedding, kitchen, or decor items actually shown in the image.

For each visible item, return:
- "label": specific descriptive product name (e.g., "Tufted Linen Accent Chair", "Matte Black Arc Floor Lamp", "Oak Dining Table")
- "brandOrStyle": likely brand or material/style (e.g., "Article / Solid White Oak")
- "category": one of "Bedding", "Lighting", "Furniture", "Kitchen", "Decor", "Rug"
- "estimatedPrice": realistic USD retail price as an integer (e.g., 380)
- "box_2d": [ymin, xmin, ymax, xmax] bounding box of the item using 0..1000 normalized coordinates (where 0,0 is top-left and 1000,1000 is bottom-right)
- "confidence": number 0.75..0.99
- "matchedProductId": matching id from this catalog ONLY if it is genuinely the same type/style of item, otherwise null:
${JSON.stringify(catalogList)}

Return ONLY valid JSON: { "detectedItems": [...] }`,
          },
        ]);

        const parsed = JSON.parse(text) as { detectedItems?: ScannedItem[] };
        if (
          Array.isArray(parsed.detectedItems) &&
          parsed.detectedItems.length > 0
        ) {
          return NextResponse.json({
            mode: "gemini-live",
            model,
            detectedItems: parsed.detectedItems.map((item) => {
              let x = item.x;
              let y = item.y;
              if (
                Array.isArray(item.box_2d) &&
                item.box_2d.length === 4 &&
                item.box_2d.every((n) => typeof n === "number")
              ) {
                const [ymin, xmin, ymax, xmax] = item.box_2d;
                x = (xmin + xmax) / 20;
                y = (ymin + ymax) / 20;
              }
              return {
                ...item,
                x: Math.min(95, Math.max(5, Math.round(x || 50))),
                y: Math.min(95, Math.max(5, Math.round(y || 50))),
                estimatedPrice: Math.max(
                  15,
                  Math.round(item.estimatedPrice || 120)
                ),
              };
            }),
          });
        }
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "Gemini Vision request failed";
        return NextResponse.json(
          {
            mode: "error",
            error: `Gemini Vision error: ${msg}`,
            detectedItems: [],
          },
          { status: 503 }
        );
      }
    }

    // Fallback when no API key is provided
    const isBedroom = /bed|sleep|master|suite/i.test(roomName || "");
    const isKitchen = /kitchen|coffee|dining|bar/i.test(roomName || "");

    const demoItems: ScannedItem[] = isBedroom
      ? [
          {
            label: "Washed Belgian Linen Duvet Set",
            brandOrStyle: "Parachute Home · Natural Linen",
            category: "Bedding",
            estimatedPrice: 289,
            x: 50,
            y: 62,
            confidence: 0.94,
            matchedProductId: "prod-linen-duvet",
          },
          {
            label: "Low-Profile White Oak Platform Bed",
            brandOrStyle: "Floyd · Solid Hardwood",
            category: "Furniture",
            estimatedPrice: 1195,
            x: 48,
            y: 78,
            confidence: 0.91,
            matchedProductId: "prod-oak-bed",
          },
          {
            label: "Washi Paper Bedside Table Lamp",
            brandOrStyle: "Noguchi Studio · Warm 2700K",
            category: "Lighting",
            estimatedPrice: 215,
            x: 24,
            y: 48,
            confidence: 0.89,
            matchedProductId: "prod-akari-lamp",
          },
        ]
      : isKitchen
      ? [
          {
            label: "Stagg EKG Electric Pour-Over Kettle",
            brandOrStyle: "Fellow · Matte Black",
            category: "Kitchen",
            estimatedPrice: 195,
            x: 36,
            y: 58,
            confidence: 0.95,
            matchedProductId: "prod-fellow-kettle",
          },
          {
            label: "6-Cup Classic Glass Pour-Over",
            brandOrStyle: "Chemex · Wood Collar",
            category: "Kitchen",
            estimatedPrice: 49,
            x: 50,
            y: 56,
            confidence: 0.92,
            matchedProductId: "prod-chemex",
          },
          {
            label: "Dome Brushed Brass Pendant Light",
            brandOrStyle: "Menu Space · Dimmable LED",
            category: "Lighting",
            estimatedPrice: 380,
            x: 54,
            y: 24,
            confidence: 0.88,
            matchedProductId: "prod-brass-pendant",
          },
        ]
      : [
          {
            label: "Curved Ivory Bouclé Sofa",
            brandOrStyle: "Article · Performance Bouclé",
            category: "Furniture",
            estimatedPrice: 1699,
            x: 42,
            y: 62,
            confidence: 0.96,
            matchedProductId: "prod-boucle-sofa",
          },
          {
            label: "Hand-Knotted Wool Berber Rug",
            brandOrStyle: "Revival Rugs · 8' × 10'",
            category: "Rug",
            estimatedPrice: 540,
            x: 50,
            y: 82,
            confidence: 0.93,
            matchedProductId: "prod-berber-rug",
          },
          {
            label: "Washi Paper Table Lamp",
            brandOrStyle: "Noguchi Studio · Ambient Glow",
            category: "Lighting",
            estimatedPrice: 215,
            x: 24,
            y: 48,
            confidence: 0.91,
            matchedProductId: "prod-akari-lamp",
          },
          {
            label: "Hand-Thrown Matte Stoneware Vase",
            brandOrStyle: "Heath Ceramics · Matte Clay",
            category: "Decor",
            estimatedPrice: 110,
            x: 72,
            y: 55,
            confidence: 0.88,
            matchedProductId: "prod-ceramic-vase",
          },
        ];

    return NextResponse.json({
      mode: "demo-fallback",
      reason: !ai
        ? "No GEMINI_API_KEY configured—showing sample tags instead of scanning your uploaded pixels."
        : "No uploaded image data—showing sample tags.",
      detectedItems: demoItems,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to auto-tag room" },
      { status: 500 }
    );
  }
}
