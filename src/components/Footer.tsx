import React from "react";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-[var(--color-border-soft)] bg-[var(--color-surface-soft)]">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-6 py-8 text-xs text-[var(--color-muted)] sm:flex-row sm:items-center lg:px-8">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-semibold text-[var(--color-ink)]">
            © 2026 StayShop
          </span>
          <span>·</span>
          <span>Book stays &amp; shop every room</span>
          <span>·</span>
          <span>Powered by Gemini AI</span>
        </div>
        <div className="flex items-center gap-5 font-medium text-[var(--color-ink)]">
          <Link href="/" className="hover:underline">
            Explore stays
          </Link>
          <Link href="/ai-studio" className="hover:underline">
            Put stay in my home
          </Link>
          <Link href="/host-studio" className="hover:underline">
            Host AI tagger
          </Link>
        </div>
      </div>
    </footer>
  );
}
