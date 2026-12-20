"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Search, Home, ShoppingBag, Heart } from "lucide-react";
import { useCart } from "@/context/CartContext";

interface NavbarProps {
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
  onVibeSearch?: (query: string) => void;
  isSearchingAI?: boolean;
}

export function Navbar({
  searchQuery = "",
  onSearchChange,
  onVibeSearch,
  isSearchingAI = false,
}: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { totalCount, openCart, savedStayIds } = useCart();
  const [localQuery, setLocalQuery] = useState(searchQuery);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onVibeSearch) {
      onVibeSearch(localQuery);
    } else {
      router.push(`/?vibe=${encodeURIComponent(localQuery)}`);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--color-border-soft)] bg-[var(--color-canvas)]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4 lg:px-8">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-primary)] text-white">
            <Home className="h-4 w-4" />
          </div>
          <span className="text-lg font-semibold tracking-[-0.015em] text-[var(--color-ink)]">
            StayShop
          </span>
        </Link>

        {/* Sentence-case Navigation */}
        <nav
          aria-label="Primary"
          className="order-3 flex w-full items-center justify-center gap-2 border-t border-[var(--color-border-soft)] pt-3 md:order-2 md:w-auto md:border-none md:pt-0"
        >
          <Link
            href="/"
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              pathname === "/" || pathname.startsWith("/stays")
                ? "bg-[var(--color-surface-soft)] font-semibold text-[var(--color-ink)]"
                : "text-[var(--color-muted)] hover:bg-[var(--color-surface-soft)] hover:text-[var(--color-ink)]"
            }`}
          >
            Stays
          </Link>
          <Link
            href="/ai-studio"
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              pathname === "/ai-studio"
                ? "bg-[var(--color-surface-soft)] font-semibold text-[var(--color-ink)]"
                : "text-[var(--color-muted)] hover:bg-[var(--color-surface-soft)] hover:text-[var(--color-ink)]"
            }`}
          >
            Put stay in my home
          </Link>
          <Link
            href="/host-studio"
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              pathname === "/host-studio"
                ? "bg-[var(--color-surface-soft)] font-semibold text-[var(--color-ink)]"
                : "text-[var(--color-muted)] hover:bg-[var(--color-surface-soft)] hover:text-[var(--color-ink)]"
            }`}
          >
            Host AI tagger
          </Link>
        </nav>

        {/* Right Actions */}
        <div className="order-2 flex items-center gap-3 md:order-3">
          <div
            className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-[var(--color-ink)] sm:flex"
            title="Saved stays"
          >
            <Heart
              className={`h-4 w-4 ${
                savedStayIds.length > 0
                  ? "fill-[var(--color-primary)] text-[var(--color-primary)]"
                  : "text-[var(--color-ink)]"
              }`}
            />
            <span>{savedStayIds.length} saved</span>
          </div>

          <button
            type="button"
            onClick={openCart}
            className="btn-secondary rounded-full! px-4 py-2 text-sm"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Cart</span>
            {totalCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--color-primary)] px-1.5 text-xs font-semibold text-white">
                {totalCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Global Segmented Pill Search Bar */}
      {pathname === "/" && (
        <div className="mx-auto max-w-3xl px-6 pb-5">
          <form
            onSubmit={handleSubmit}
            className="search-pill flex items-center p-2 pl-6"
          >
            <div className="flex-1 pr-4">
              <label
                htmlFor="vibe-search-input"
                className="block text-xs font-semibold text-[var(--color-ink)]"
              >
                Vibe or destination
              </label>
              <input
                id="vibe-search-input"
                type="text"
                value={localQuery}
                onChange={(e) => {
                  setLocalQuery(e.target.value);
                  onSearchChange?.(e.target.value);
                }}
                placeholder="Warm desert minimalist, rainy cabin..."
                className="w-full bg-transparent text-sm text-[var(--color-ink)] placeholder:text-[var(--color-muted)] focus:outline-none"
              />
            </div>

            <div className="hidden h-8 w-px bg-[var(--color-border-soft)] sm:block" />

            <div className="hidden px-5 sm:block">
              <span className="block text-xs font-semibold text-[var(--color-ink)]">
                Match mode
              </span>
              <span className="block text-sm text-[var(--color-muted)]">
                AI room match
              </span>
            </div>

            <div className="hidden h-8 w-px bg-[var(--color-border-soft)] md:block" />

            <div className="hidden px-5 md:block">
              <span className="block text-xs font-semibold text-[var(--color-ink)]">
                Catalog
              </span>
              <span className="block text-sm text-[var(--color-muted)]">
                Shoppable stays
              </span>
            </div>

            <button
              type="submit"
              disabled={isSearchingAI}
              aria-label="Search stays"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary)] text-white transition duration-150 ease-[cubic-bezier(0.2,0,0,1)] hover:bg-[var(--color-primary-hover)] active:scale-96 disabled:opacity-60"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </header>
  );
}
