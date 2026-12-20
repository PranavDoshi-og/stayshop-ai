"use client";

import React, { useState } from "react";
import { X, Trash2, Plus, Minus, CheckCircle2 } from "lucide-react";
import { useCart } from "@/context/CartContext";

export function CartDrawer() {
  const {
    items,
    isOpen,
    closeCart,
    removeItem,
    updateQty,
    clearCart,
    subtotal,
    bundleDiscount,
    total,
  } = useCart();
  const [checkedOut, setCheckedOut] = useState(false);

  if (!isOpen) return null;

  const handleCheckout = () => {
    setCheckedOut(true);
    setTimeout(() => {
      clearCart();
      setCheckedOut(false);
      closeCart();
    }, 2200);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/35">
      <div
        className="flex h-full w-full max-w-md flex-col bg-[var(--color-canvas)]"
        style={{ boxShadow: "var(--shadow-modal)" }}
      >
        <div className="flex items-center justify-between border-b border-[var(--color-border-soft)] px-4 py-4 sm:px-6 sm:py-5">
          <div>
            <h2 className="text-lg font-semibold text-[var(--color-ink)]">
              Your stay cart
            </h2>
            <p className="text-xs text-[var(--color-muted)]">
              Unified checkout · Supports stay hosts
            </p>
          </div>
          <button
            type="button"
            onClick={closeCart}
            className="icon-btn"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
          {checkedOut ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <CheckCircle2 className="mb-3 h-12 w-12 text-[var(--color-ink)]" />
              <h3 className="text-lg font-semibold text-[var(--color-ink)]">
                Order placed
              </h3>
              <p className="mt-1 text-sm text-[var(--color-body)]">
                Your curated stay items are on the way, and host commissions
                have been credited.
              </p>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="text-sm font-medium text-[var(--color-ink)]">
                Your cart is empty
              </p>
              <p className="mt-1 text-xs text-[var(--color-muted)]">
                Select any pin in a stay room to add exact pieces.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={item.product.id}
                  className="flex gap-4 border-b border-[var(--color-border-soft)] pb-4 last:border-none"
                >
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="h-20 w-20 rounded-[var(--radius-card)] object-cover"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-sm font-semibold text-[var(--color-ink)]">
                          {item.product.name}
                        </h4>
                        <button
                          type="button"
                          onClick={() => removeItem(item.product.id)}
                          className="icon-btn h-7! w-7! text-[var(--color-muted)]"
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="text-xs text-[var(--color-muted)]">
                        {item.product.brand} · {item.hostName}&apos;s stay
                      </p>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center gap-2 rounded-full border border-[var(--color-border)] px-2.5 py-0.5">
                        <button
                          type="button"
                          onClick={() => updateQty(item.product.id, -1)}
                          className="text-[var(--color-ink)]"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="text-xs font-medium text-[var(--color-ink)]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.product.id, 1)}
                          className="text-[var(--color-ink)]"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold text-[var(--color-ink)]">
                        ${(item.product.price * item.quantity).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && !checkedOut && (
          <div className="border-t border-[var(--color-border-soft)] bg-[var(--color-surface-soft)] px-4 py-4 sm:px-6 sm:py-5">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-[var(--color-body)]">
                <span>Subtotal</span>
                <span>${subtotal.toLocaleString()}</span>
              </div>
              {bundleDiscount > 0 ? (
                <div className="flex justify-between font-medium text-[var(--color-ink)]">
                  <span>Room bundle (10% off 3+ items)</span>
                  <span>-${bundleDiscount.toLocaleString()}</span>
                </div>
              ) : (
                <p className="text-xs text-[var(--color-muted)]">
                  Add {3 - items.reduce((a, b) => a + b.quantity, 0)} more item(s)
                  to unlock 10% room bundle savings.
                </p>
              )}
              <div className="flex justify-between border-t border-[var(--color-border)] pt-3 text-base font-semibold text-[var(--color-ink)]">
                <span>Total</span>
                <span>${total.toLocaleString()}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleCheckout}
              className="btn-primary mt-4 w-full py-3 text-sm"
            >
              Checkout unified cart
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
