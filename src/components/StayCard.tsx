"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Heart, Star, ChevronLeft, ChevronRight } from "lucide-react";
import { Stay, getStayProductCount } from "@/data/stays";
import { useCart } from "@/context/CartContext";

interface StayCardProps {
  stay: Stay;
  aiReason?: string;
}

export function StayCard({ stay, aiReason }: StayCardProps) {
  const { savedStayIds, toggleSavedStay } = useCart();
  const isSaved = savedStayIds.includes(stay.id);
  const itemCount = getStayProductCount(stay);

  const photos = [stay.coverImage, ...stay.rooms.map((r) => r.image)];
  const [photoIdx, setPhotoIdx] = useState(0);

  const prevPhoto = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setPhotoIdx((i) => (i === 0 ? photos.length - 1 : i - 1));
  };

  const nextPhoto = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setPhotoIdx((i) => (i === photos.length - 1 ? 0 : i + 1));
  };

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-image)] bg-[var(--color-surface-soft)]">
        <Link href={`/stays/${stay.id}`} className="block h-full w-full">
          <img
            src={photos[photoIdx]}
            alt={stay.title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
          />
        </Link>

        {/* Top-left minimal pill */}
        <div className="pointer-events-none absolute top-3 left-3 rounded-full bg-[var(--color-canvas)]/95 px-3 py-1 text-xs font-medium text-[var(--color-ink)] shadow-xs">
          {itemCount} items shoppable
        </div>

        {/* Top-right circular heart button */}
        <button
          type="button"
          onClick={() => toggleSavedStay(stay.id)}
          aria-label={isSaved ? "Remove from saved" : "Save stay"}
          className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/25 text-white transition hover:bg-black/45 active:scale-96"
        >
          <Heart
            className={`h-4 w-4 ${
              isSaved
                ? "fill-[var(--color-primary)] text-[var(--color-primary)]"
                : "text-white"
            }`}
          />
        </button>

        {/* Hover / Touch Carousel Arrows */}
        {photos.length > 1 && (
          <>
            <button
              type="button"
              onClick={prevPhoto}
              aria-label="Previous room photo"
              className="absolute top-1/2 left-2.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-[var(--color-canvas)]/90 text-[var(--color-ink)] opacity-90 shadow-sm transition sm:opacity-0 sm:group-hover:opacity-100 hover:bg-[var(--color-canvas)] active:scale-96"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={nextPhoto}
              aria-label="Next room photo"
              className="absolute top-1/2 right-2.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-[var(--color-canvas)]/90 text-[var(--color-ink)] opacity-90 shadow-sm transition sm:opacity-0 sm:group-hover:opacity-100 hover:bg-[var(--color-canvas)] active:scale-96"
            >
              <ChevronRight className="h-4 w-4" />
            </button>

            {/* Pagination Dots */}
            <div className="pointer-events-none absolute bottom-2.5 left-1/2 flex -translate-x-1/2 items-center gap-1.5">
              {photos.map((_, idx) => (
                <span
                  key={idx}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === photoIdx
                      ? "w-2 bg-white"
                      : "w-1.5 bg-white/60"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <Link href={`/stays/${stay.id}`} className="mt-3 flex flex-col gap-0.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 text-[15px] font-semibold text-[var(--color-ink)]">
            {stay.location}
          </h3>
          <span className="flex shrink-0 items-center gap-1 text-sm font-medium text-[var(--color-ink)]">
            <Star className="h-3.5 w-3.5 fill-[var(--color-ink)] text-[var(--color-ink)]" />
            {stay.rating}
          </span>
        </div>

        <p className="line-clamp-1 text-sm text-[var(--color-muted)]">
          {stay.title}
        </p>

        <p className="text-sm text-[var(--color-muted)]">
          Hosted by {stay.hostName} · {stay.rooms.length} shoppable room
          {stay.rooms.length > 1 ? "s" : ""}
        </p>

        {aiReason && (
          <p className="mt-1.5 rounded-[var(--radius-control)] bg-[var(--color-surface-soft)] px-2.5 py-1.5 text-xs text-[var(--color-body)]">
            {aiReason}
          </p>
        )}

        <div className="mt-1.5 flex items-baseline gap-1 text-[15px]">
          <span className="font-semibold text-[var(--color-ink)]">
            ${stay.nightlyRate}
          </span>
          <span className="text-sm text-[var(--color-muted)]">night</span>
        </div>
      </Link>
    </article>
  );
}
