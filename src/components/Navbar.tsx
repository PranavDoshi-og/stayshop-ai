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
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:gap-4 sm:px-6 sm:py-4 lg:px-8">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-primary)] text-white">
            <Home className="h-4 w-4" />
          </div>
          <span className="text-base font-semibold tracking-[-0.015em] text-[var(--color-ink)] sm:text-lg">
            StayShop
          </span>
        </Link>

        {/* Sentence-case Navigation */}
        <nav
          aria-label="Primary"
          className="no-scrollbar order-3 flex w-full items-center justify-start gap-1.5 overflow-x-auto border-t border-[var(--color-border-soft)] pt-2.5 sm:justify-center sm:gap-2 md:order-2 md:w-auto md:border-none md:pt-0"
        >
          <Link
            href="/"
            className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition sm:px-4 sm:py-2 sm:text-sm ${
              pathname === "/" || pathname.startsWith("/stays")
                ? "bg-[var(--color-surface-soft)] font-semibold text-[var(--color-ink)]"
                : "text-[var(--color-muted)] hover:bg-[var(--color-surface-soft)] hover:text-[var(--color-ink)]"
            }`}
          >
            Stays
          </Link>
          <Link
            href="/ai-studio"
            className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition sm:px-4 sm:py-2 sm:text-sm ${
              pathname === "/ai-studio"
                ? "bg-[var(--color-surface-soft)] font-semibold text-[var(--color-ink)]"
                : "text-[var(--color-muted)] hover:bg-[var(--color-surface-soft)] hover:text-[var(--color-ink)]"
            }`}
          >
            Put stay in my home
          </Link>
          <Link
            href="/host-studio"
            className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium transition sm:px-4 sm:py-2 sm:text-sm ${
              pathname === "/host-studio"
                ? "bg-[var(--color-surface-soft)] font-semibold text-[var(--color-ink)]"
                : "text-[var(--color-muted)] hover:bg-[var(--color-surface-soft)] hover:text-[var(--color-ink)]"
            }`}
          >
            Host AI tagger
          </Link>
        </nav>

        {/* Right Actions */}
        <div className="order-2 flex items-center gap-2 sm:gap-3 md:order-3">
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
            className="btn-secondary rounded-full! px-3.5 py-1.5 text-xs sm:px-4 sm:py-2 sm:text-sm"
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
        <div className="mx-auto max-w-3xl px-4 pb-4 sm:px-6 sm:pb-5">
          <form
            onSubmit={handleSubmit}
            className="search-pill flex items-center p-1.5 pl-4 sm:p-2 sm:pl-6"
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
