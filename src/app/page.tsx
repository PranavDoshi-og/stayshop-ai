"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Compass,
  Sun,
  Trees,
  Waves,
  Armchair,
  Sparkles,
} from "lucide-react";
import { STAYS, CATEGORIES } from "@/data/stays";
import { Navbar } from "@/components/Navbar";
import { StayCard } from "@/components/StayCard";
import { useCart } from "@/context/CartContext";

interface VibeMatch {
  stayId: string;
  reason: string;
}

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  "All Stays": Compass,
  "Desert Retreats": Sun,
  "Japandi Cabins": Trees,
  "Coastal Villas": Waves,
  "Mid-Century Lofts": Armchair,
  "Boutique Studios": Sparkles,
};

const QUICK_VIBES = [
  "Warm desert minimalist",
  "Rainy cabin reading nook",
  "Sunlit coastal linen",
];

export default function HomePage() {
  const { customStays } = useCart();
  const allStays = useMemo(() => [...customStays, ...STAYS], [customStays]);
  const [selectedCategory, setSelectedCategory] = useState<string>("All Stays");
  const [searchQuery, setSearchQuery] = useState("");
  const [vibeMatches, setVibeMatches] = useState<VibeMatch[] | null>(null);
  const [vibeSummary, setVibeSummary] = useState<string | null>(null);
  const [isSearchingAI, setIsSearchingAI] = useState(false);

  const handleVibeSearch = async (query: string) => {
    const trimmed = query.trim();
    setSearchQuery(trimmed);
    if (!trimmed) {
      setVibeMatches(null);
      setVibeSummary(null);
      return;
    }
    setIsSearchingAI(true);
    try {
      const res = await fetch("/api/ai/vibe-search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed }),
      });
      const data = await res.json();
      setVibeMatches(data.matches ?? []);
      setVibeSummary(data.summary ?? null);
    } catch {
      setVibeMatches(null);
    } finally {
      setIsSearchingAI(false);
    }
  };

  const displayedStays = useMemo(() => {
    if (vibeMatches && vibeMatches.length > 0) {
      return vibeMatches
        .map((m) => ({
          stay: allStays.find((s) => s.id === m.stayId),
          reason: m.reason,
        }))
        .filter((x): x is { stay: (typeof STAYS)[number]; reason: string } =>
          Boolean(x.stay)
        );
    }

    return allStays.filter((stay) => {
      const matchesCat =
        selectedCategory === "All Stays" || stay.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesText =
        !q ||
        stay.title.toLowerCase().includes(q) ||
        stay.location.toLowerCase().includes(q) ||
        stay.vibeTags.some((t) => t.toLowerCase().includes(q));
      return matchesCat && matchesText;
    }).map((stay) => ({ stay, reason: undefined }));
  }, [allStays, selectedCategory, searchQuery, vibeMatches]);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-canvas)]">
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={(val) => {
          setSearchQuery(val);
          if (!val.trim()) {
            setVibeMatches(null);
            setVibeSummary(null);
          }
        }}
        onVibeSearch={handleVibeSearch}
        isSearchingAI={isSearchingAI}
      />

      {/* Airbnb-style Icon + Underline Category Strip */}
      <div className="border-b border-[var(--color-border-soft)] bg-[var(--color-canvas)]">
        <div className="no-scrollbar mx-auto flex max-w-7xl items-center gap-6 overflow-x-auto px-4 sm:gap-8 sm:px-6 lg:px-8">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat && !vibeMatches;
            const Icon = CATEGORY_ICONS[cat] ?? Compass;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setVibeMatches(null);
                  setVibeSummary(null);
                }}
                className={`flex shrink-0 flex-col items-center gap-1.5 border-b-2 py-3.5 text-xs font-medium transition ${
                  active
                    ? "border-[var(--color-ink)] text-[var(--color-ink)]"
                    : "border-transparent text-[var(--color-muted)] hover:border-[var(--color-border)] hover:text-[var(--color-ink)]"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{cat}</span>
              </button>
            );
          })}
        </div>
      </div>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Clean Intro Band with 1-click Vibe Chips */}
        <section className="mb-8 flex flex-col justify-between gap-5 rounded-[var(--radius-modal)] border border-[var(--color-border-soft)] bg-[var(--color-surface-soft)] p-5 sm:mb-10 sm:gap-6 sm:p-8 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <h1 className="text-xl font-semibold text-[var(--color-ink)] sm:text-[28px]">
              Book the stay. Shop the exact bed, lamp &amp; coffee bar.
            </h1>
            <p className="mt-2 text-sm text-[var(--color-body)]">
              Hover any stay to browse rooms, click item pins for host reviews,
              or try an instant AI vibe match:
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {QUICK_VIBES.map((vibe) => (
                <button
                  key={vibe}
                  type="button"
                  onClick={() => handleVibeSearch(vibe)}
                  className="rounded-full border border-[var(--color-border)] bg-[var(--color-canvas)] px-3 py-1 text-xs font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-surface-strong)] active:scale-96"
                >
                  {vibe}
                </button>
              ))}
            </div>
          </div>
          <div className="flex w-full shrink-0 flex-col gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap sm:gap-3">
            <Link
              href="/ai-studio"
              className="btn-primary w-full px-5 py-3 text-sm sm:w-auto"
            >
              Put stay in my home
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/host-studio"
              className="btn-secondary w-full px-5 py-3 text-sm sm:w-auto"
            >
              Host AI tagger
            </Link>
          </div>
        </section>

        {/* AI Vibe Search Summary */}
        {vibeSummary && (
          <div className="mb-8 flex items-center justify-between gap-4 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-soft)] px-5 py-3.5 text-sm text-[var(--color-ink)]">
            <span>{vibeSummary}</span>
            <button
              type="button"
              onClick={() => {
                setVibeMatches(null);
                setVibeSummary(null);
                setSearchQuery("");
              }}
              className="shrink-0 text-xs font-semibold text-[var(--color-ink)] underline"
            >
              Reset
            </button>
          </div>
        )}

        {/* Stays Grid */}
        <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {displayedStays.map(({ stay, reason }) => (
            <StayCard key={stay.id} stay={stay} aiReason={reason} />
          ))}
        </div>

        {displayedStays.length === 0 && (
          <div className="py-16 text-center">
            <p className="text-sm font-medium text-[var(--color-muted)]">
              No stays matched that filter. Try &quot;All Stays&quot; or an AI
              vibe search.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
