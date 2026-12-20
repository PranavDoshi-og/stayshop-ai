"use client";

import React, { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Wand2, Upload, ShoppingBag, Lightbulb, Check } from "lucide-react";
import { STAYS, PRODUCTS, Product } from "@/data/stays";
import { Navbar } from "@/components/Navbar";
import { useCart } from "@/context/CartContext";

interface VisualizeResult {
  mode: string;
  headline: string;
  stylingPlan: string;
  lightingTip: string;
  recommendedProductIds: string[];
}

function AIStudioInner() {
  const searchParams = useSearchParams();
  const initialStay = searchParams.get("stay") ?? STAYS[0].id;

  const [selectedStayId, setSelectedStayId] = useState(initialStay);
  const [userRoomNote, setUserRoomNote] = useState(
    "Medium apartment bedroom with white walls and hardwood floors"
  );
  const [budgetLimit, setBudgetLimit] = useState(1200);
  const [userImagePreview, setUserImagePreview] = useState<string | null>(
    "https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=900&q=80"
  );
  const [uploadedDataUrl, setUploadedDataUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VisualizeResult | null>(null);

  const { addBundle, addItem } = useCart();

  const selectedStay =
    STAYS.find((s) => s.id === selectedStayId) ?? STAYS[0];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      setUserImagePreview(dataUrl);
      setUploadedDataUrl(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/ai/visualize-room", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stayId: selectedStayId,
          userRoomNote,
          budgetLimit,
          userImageDataUrl: uploadedDataUrl,
        }),
      });
      const data = await res.json();
      setResult(data);
    } finally {
      setLoading(false);
    }
  };

  const recommendedProducts: Product[] = (result?.recommendedProductIds ?? [])
    .map((id) => PRODUCTS[id])
    .filter(Boolean);

  const bundleTotal = recommendedProducts.reduce((s, p) => s + p.price, 0);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-canvas)]">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="mb-8 max-w-2xl">
          <p className="text-xs font-medium text-[var(--color-muted)]">
            AI room-to-room restyler
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold text-[var(--color-ink)] sm:text-3xl">
            Put this stay in my home
          </h1>
          <p className="mt-2 text-sm text-[var(--color-body)]">
            Pick a stay you loved, upload a photo of your own room, and let
            Gemini AI adapt the stay&apos;s furniture and lighting to fit your
            space and budget.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left Form */}
          <form
            onSubmit={handleGenerate}
            className="space-y-5 rounded-[var(--radius-modal)] border border-[var(--color-border-soft)] bg-[var(--color-surface-soft)] p-6 lg:col-span-5"
          >
            <div>
              <label className="block text-xs font-semibold text-[var(--color-ink)]">
                1. Choose inspiration stay
              </label>
              <select
                value={selectedStayId}
                onChange={(e) => setSelectedStayId(e.target.value)}
                className="mt-2 w-full rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-canvas)] px-3.5 py-2.5 text-sm font-medium text-[var(--color-ink)] focus:border-[var(--color-ink)] focus:outline-none"
              >
                {STAYS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title} ({s.location})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--color-ink)]">
                2. Your room photo
              </label>
              <div className="mt-2 overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-canvas)]">
                {userImagePreview && (
                  <img
                    src={userImagePreview}
                    alt="Your room"
                    className="h-44 w-full object-cover"
                  />
                )}
                <label className="flex cursor-pointer items-center justify-center gap-2 border-t border-[var(--color-border-soft)] px-4 py-2.5 text-xs font-medium text-[var(--color-ink)] hover:bg-[var(--color-surface-soft)]">
                  <Upload className="h-4 w-4 text-[var(--color-ink)]" />
                  Upload your room photo (or use sample)
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--color-ink)]">
                3. Room details &amp; constraints
              </label>
              <textarea
                rows={3}
                value={userRoomNote}
                onChange={(e) => setUserRoomNote(e.target.value)}
                className="mt-2 w-full rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-canvas)] p-3 text-sm text-[var(--color-ink)] focus:border-[var(--color-ink)] focus:outline-none"
                placeholder="e.g., Small sunny studio, queen bed, warm wood floors..."
              />
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-[var(--color-ink)]">
                <span>4. Target budget</span>
                <span>${budgetLimit.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min={300}
                max={3500}
                step={100}
                value={budgetLimit}
                onChange={(e) => setBudgetLimit(Number(e.target.value))}
                className="mt-2 w-full accent-[var(--color-primary)]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3.5 text-sm"
            >
              <Wand2 className="h-4 w-4" />
              {loading
                ? "Analyzing room & matching items..."
                : "Generate my room adaptation"}
            </button>
          </form>

          {/* Right Output */}
          <div className="lg:col-span-7">
            {!result ? (
              <div className="flex h-full min-h-80 flex-col items-center justify-center rounded-[var(--radius-modal)] border border-dashed border-[var(--color-border)] bg-[var(--color-surface-soft)]/50 p-8 text-center">
                <Wand2 className="mb-3 h-9 w-9 text-[var(--color-muted)]" />
                <h2 className="text-base font-semibold text-[var(--color-ink)]">
                  Ready to restyle your room
                </h2>
                <p className="mt-1 max-w-md text-xs text-[var(--color-muted)]">
                  Click &ldquo;Generate my room adaptation&rdquo; to see how{" "}
                  <span className="font-medium text-[var(--color-ink)]">
                    {selectedStay.title}
                  </span>{" "}
                  translates into your own space.
                </p>
              </div>
            ) : (
              <div className="surface-modal space-y-6 p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-surface-soft)] px-3 py-1 text-xs font-medium text-[var(--color-ink)]">
                    <Check className="h-3.5 w-3.5" />
                    {result.mode === "gemini-live"
                      ? "Gemini Vision live analysis"
                      : "Demo AI plan (add GEMINI_API_KEY for live Vision)"}
                  </span>
                </div>

                <div>
                  <h2 className="text-xl font-semibold text-[var(--color-ink)]">
                    {result.headline}
                  </h2>
                  <p className="mt-2 text-sm text-[var(--color-body)]">
                    {result.stylingPlan}
                  </p>
                </div>

                <div className="flex items-start gap-2.5 rounded-[var(--radius-card)] bg-[var(--color-surface-soft)] p-4 text-xs text-[var(--color-body)]">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-ink)]" />
                  <div>
                    <span className="font-semibold text-[var(--color-ink)]">
                      AI lighting tip:{" "}
                    </span>
                    {result.lightingTip}
                  </div>
                </div>

                <div>
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-sm font-semibold text-[var(--color-ink)]">
                      Recommended bundle ({recommendedProducts.length} items · $
                      {bundleTotal.toLocaleString()})
                    </h3>
                    <button
                      type="button"
                      onClick={() =>
                        addBundle(
                          recommendedProducts,
                          selectedStay.title,
                          selectedStay.hostName
                        )
                      }
                      className="btn-primary w-full px-4 py-2 text-xs sm:w-auto"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      Add all to cart
                    </button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {recommendedProducts.map((p) => (
                      <div
                        key={p.id}
                        className="flex gap-3 rounded-[var(--radius-card)] border border-[var(--color-border-soft)] p-3"
                      >
                        <img
                          src={p.image}
                          alt={p.name}
                          className="h-16 w-16 rounded-[var(--radius-control)] object-cover"
                        />
                        <div className="flex flex-1 flex-col justify-between">
                          <div>
                            <p className="text-xs text-[var(--color-muted)]">
                              {p.brand}
                            </p>
                            <h4 className="line-clamp-1 text-xs font-semibold text-[var(--color-ink)]">
                              {p.name}
                            </h4>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-[var(--color-ink)]">
                              ${p.price}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                addItem(
                                  p,
                                  selectedStay.title,
                                  selectedStay.hostName
                                )
                              }
                              className="text-xs font-medium text-[var(--color-ink)] underline"
                            >
                              + Add
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default function AIStudioPage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm">Loading AI studio...</div>}>
      <AIStudioInner />
    </Suspense>
  );
}
