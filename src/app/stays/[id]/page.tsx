"use client";

import React, { useState, use } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Star,
  MapPin,
  ShoppingBag,
  Check,
  Calendar,
} from "lucide-react";
import { STAYS, PRODUCTS } from "@/data/stays";
import { Navbar } from "@/components/Navbar";
import { useCart } from "@/context/CartContext";

export default function StayDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const {
    addItem,
    addBundle,
    customStays,
    customProducts,
    hasLoadedCustomStays,
  } = useCart();

  const allProducts = { ...PRODUCTS, ...customProducts };
  const stay = [...customStays, ...STAYS].find((s) => s.id === id);

  const [activeRoomIdx, setActiveRoomIdx] = useState(0);
  const [selectedHotspotId, setSelectedHotspotId] = useState<string | null>(
    stay?.rooms[0]?.hotspots[0]?.id ?? null
  );
  const [booked, setBooked] = useState(false);
  const [addedId, setAddedId] = useState<string | null>(null);

  if (!stay && !hasLoadedCustomStays) {
    return (
      <div className="flex min-h-screen flex-col bg-[var(--color-canvas)]">
        <Navbar />
        <main className="mx-auto flex w-full max-w-7xl flex-1 items-center justify-center px-4 py-16 text-sm text-[var(--color-muted)]">
          Loading stay...
        </main>
      </div>
    );
  }

  if (!stay) notFound();

  const activeRoom = stay.rooms[activeRoomIdx];
  const roomProducts = activeRoom.hotspots
    .map((h) => ({ hotspot: h, product: allProducts[h.productId] }))
    .filter((x) => Boolean(x.product));

  const roomTotal = roomProducts.reduce((sum, x) => sum + x.product.price, 0);

  const handleAdd = (productId: string) => {
    const product = allProducts[productId];
    if (!product) return;
    addItem(product, stay.title, stay.hostName);
    setAddedId(productId);
    setTimeout(() => setAddedId(null), 1400);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-canvas)]">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {/* Back + Title */}
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-[var(--color-ink)] hover:underline"
          >
            <span className="icon-btn h-8! w-8!">
              <ArrowLeft className="h-4 w-4" />
            </span>
            Back to stays
          </Link>

          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold text-[var(--color-ink)] sm:text-3xl">
                {stay.title}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-2.5 text-sm text-[var(--color-muted)]">
                <span className="flex items-center gap-1 font-medium text-[var(--color-ink)]">
                  <Star className="h-4 w-4 fill-[var(--color-ink)] text-[var(--color-ink)]" />
                  {stay.rating} ({stay.reviewCount} reviews)
                </span>
                <span>·</span>
                <span className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  {stay.location}
                </span>
                <span>·</span>
                <span className="rounded-full bg-[var(--color-surface-soft)] px-3 py-0.5 text-xs font-medium text-[var(--color-ink)]">
                  {stay.hostBadge}
                </span>
              </div>
            </div>

            <Link
              href={`/ai-studio?stay=${stay.id}`}
              className="btn-secondary w-full px-4 py-2.5 text-sm sm:w-auto"
            >
              Preview this stay in my home
            </Link>
          </div>
        </div>

        {/* Room Switcher Tabs */}
        <div className="no-scrollbar mb-6 flex items-center gap-2 overflow-x-auto">
          {stay.rooms.map((room, idx) => (
            <button
              key={room.id}
              type="button"
              onClick={() => {
                setActiveRoomIdx(idx);
                setSelectedHotspotId(room.hotspots[0]?.id ?? null);
              }}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium transition ${
                activeRoomIdx === idx
                  ? "bg-[var(--color-ink)] text-white"
                  : "border border-[var(--color-border)] bg-[var(--color-canvas)] text-[var(--color-ink)] hover:bg-[var(--color-surface-soft)]"
              }`}
            >
              {room.name} ({room.hotspots.length})
            </button>
          ))}
        </div>

        {/* Main 2-Col Interactive Hotspot + Product List */}
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Interactive Room Image */}
          <div className="lg:col-span-7">
            <div className="relative aspect-[16/11] w-full overflow-hidden rounded-[var(--radius-image)] bg-[var(--color-surface-soft)]">
              <img
                src={activeRoom.image}
                alt={activeRoom.name}
                className="h-full w-full object-cover"
              />

              {/* Hotspot Pins */}
              {roomProducts.map(({ hotspot, product }) => {
                const isSelected = selectedHotspotId === hotspot.id;
                return (
                  <button
                    key={hotspot.id}
                    type="button"
                    onClick={() => setSelectedHotspotId(hotspot.id)}
                    style={{ left: `${hotspot.x}%`, top: `${hotspot.y}%` }}
                    className={`group absolute -translate-x-1/2 -translate-y-1/2 transition-transform ${
                      isSelected ? "z-20 scale-110" : "z-10 hover:scale-105"
                    }`}
                    aria-label={`Inspect ${product.name}`}
                  >
                    {isSelected && (
                      <span className="absolute inset-0 animate-ping rounded-full bg-[var(--color-primary)]/45" />
                    )}
                    <span
                      className={`relative flex h-8 w-8 items-center justify-center rounded-full border-2 border-white shadow-sm ${
                        isSelected
                          ? "bg-[var(--color-primary)] text-white"
                          : "bg-[var(--color-ink)]/90 text-white"
                      }`}
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                    </span>
                    <span className="pointer-events-none absolute top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-[var(--radius-control)] bg-[var(--color-ink)] px-2.5 py-1 text-xs font-medium text-white opacity-0 transition group-hover:opacity-100">
                      {product.name} · ${product.price}
                    </span>
                  </button>
                );
              })}

              <div className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-black/65 px-3 py-1 text-xs font-medium text-white">
                Click any pin to inspect and shop the exact item
              </div>
            </div>

            {/* Stay Description + Booking Card */}
            <div className="surface-modal mt-6 grid gap-6 p-6 sm:grid-cols-3 sm:items-center">
              <div className="sm:col-span-2">
                <h2 className="text-base font-semibold text-[var(--color-ink)]">
                  About {stay.hostName}&apos;s stay
                </h2>
                <p className="mt-1.5 text-sm text-[var(--color-body)]">
                  {stay.description}
                </p>
              </div>
              <div className="flex flex-col items-start gap-3 border-t border-[var(--color-border-soft)] pt-4 sm:items-end sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6">
                <div>
                  <span className="text-xl font-semibold text-[var(--color-ink)]">
                    ${stay.nightlyRate}
                  </span>
                  <span className="text-sm text-[var(--color-muted)]">
                    {" "}
                    night
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setBooked(true)}
                  className="btn-primary w-full px-4 py-2.5 text-sm sm:w-auto"
                >
                  {booked ? (
                    <>
                      <Check className="h-4 w-4" />
                      Stay requested
                    </>
                  ) : (
                    <>
                      <Calendar className="h-4 w-4" />
                      Reserve stay
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Right Panel: Tagged Products */}
          <div className="flex flex-col gap-4 lg:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border border-[var(--color-border-soft)] bg-[var(--color-surface-soft)] p-4">
              <div>
                <h2 className="text-sm font-semibold text-[var(--color-ink)]">
                  Shop {activeRoom.name}
                </h2>
                <p className="text-xs text-[var(--color-muted)]">
                  {roomProducts.length} verified items · 10% off 3+ items
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  addBundle(
                    roomProducts.map((x) => x.product),
                    stay.title,
                    stay.hostName
                  )
                }
                className="btn-primary px-4 py-2 text-xs"
              >
                Shop all (${Math.round(roomTotal * 0.9).toLocaleString()})
              </button>
            </div>

            <div className="space-y-3">
              {roomProducts.map(({ hotspot, product }) => {
                const isSelected = selectedHotspotId === hotspot.id;
                const justAdded = addedId === product.id;
                return (
                  <div
                    key={hotspot.id}
                    onClick={() => setSelectedHotspotId(hotspot.id)}
                    className={`cursor-pointer rounded-[var(--radius-card)] border p-4 transition ${
                      isSelected
                        ? "border-[var(--color-ink)] bg-[var(--color-surface-soft)]"
                        : "border-[var(--color-border-soft)] bg-[var(--color-canvas)] hover:border-[var(--color-border)]"
                    }`}
                  >
                    <div className="flex gap-4">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-20 w-20 shrink-0 rounded-[var(--radius-control)] object-cover"
                      />
                      <div className="flex flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="text-xs font-medium text-[var(--color-muted)]">
                                {product.brand} · {product.category}
                              </span>
                              <h3 className="text-sm font-semibold text-[var(--color-ink)]">
                                {product.name}
                              </h3>
                            </div>
                            <span className="text-sm font-semibold text-[var(--color-ink)]">
                              ${product.price}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                            {product.dimensions}
                          </p>
                        </div>

                        <p className="mt-2 rounded-[var(--radius-control)] bg-[var(--color-surface-soft)] px-3 py-2 text-xs text-[var(--color-body)]">
                          &ldquo;{product.hostNote}&rdquo; — {stay.hostName}
                        </p>

                        <div className="mt-3 flex items-center justify-between">
                          <span className="text-xs text-[var(--color-muted)]">
                            Host earns {product.affiliateCommissionPct}%
                            commission
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleAdd(product.id);
                            }}
                            className="btn-secondary px-3.5 py-1.5 text-xs"
                          >
                            {justAdded ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                Added
                              </>
                            ) : (
                              "Add to cart"
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
