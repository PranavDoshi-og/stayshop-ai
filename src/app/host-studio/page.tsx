"use client";

import React, { useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import {
  Camera,
  Upload,
  ShoppingBag,
  QrCode,
  CheckCircle2,
  AlertCircle,
  Download,
  ExternalLink,
} from "lucide-react";
import { PRODUCTS, Product, Stay } from "@/data/stays";
import { Navbar } from "@/components/Navbar";
import { useCart } from "@/context/CartContext";

interface DetectedItem {
  label: string;
  brandOrStyle: string;
  category: "Bedding" | "Lighting" | "Furniture" | "Kitchen" | "Decor" | "Rug";
  estimatedPrice: number;
  x: number;
  y: number;
  confidence: number;
  matchedProductId?: string | null;
}

export default function HostStudioPage() {
  const [roomName, setRoomName] = useState("Sunlit Guest Living Room");
  const [previewUrl, setPreviewUrl] = useState<string>(
    "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80"
  );
  const [uploadedDataUrl, setUploadedDataUrl] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [mode, setMode] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);
  const [detected, setDetected] = useState<DetectedItem[]>([]);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [publishedStayId, setPublishedStayId] = useState<string | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  const { addItem, publishCustomStay } = useCart();

  const buildProductFromDetected = (item: DetectedItem, idx: number, stayId: string): Product => {
    const matched = item.matchedProductId
      ? PRODUCTS[item.matchedProductId]
      : null;
    if (matched) {
      return {
        ...matched,
        id: `${stayId}-item-${idx}`,
        name: item.label,
        price: item.estimatedPrice,
      };
    }
    return {
      id: `${stayId}-item-${idx}`,
      name: item.label,
      brand: item.brandOrStyle || "Host Curated",
      category: item.category || "Decor",
      price: item.estimatedPrice,
      dimensions: "Verified from host photo",
      hostNote: `Tagged in ${roomName}`,
      image: previewUrl,
      affiliateCommissionPct: 12,
    };
  };

  const handlePublishRoom = async () => {
    const slug =
      roomName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") || "custom-stay";
    const stayId = `${slug}-${Date.now().toString(36)}`;

    const products = detected.map((item, idx) =>
      buildProductFromDetected(item, idx, stayId)
    );
    const hotspots = detected.map((item, idx) => ({
      id: `hs-${stayId}-${idx}`,
      x: item.x,
      y: item.y,
      productId: products[idx].id,
    }));

    const newStay: Stay = {
      id: stayId,
      title: roomName,
      location: "Host Published Stay",
      category: "Boutique Studios",
      vibeTags: ["host curated", "ai tagged", roomName.toLowerCase()],
      nightlyRate: 295,
      rating: 5.0,
      reviewCount: 1,
      hostName: "You (Host)",
      hostBadge: "AI-Tagged Stay",
      description: `Shoppable room published from Host AI Tagger with ${products.length} verified price-tagged items.`,
      coverImage: previewUrl,
      rooms: [
        {
          id: `room-${stayId}`,
          name: roomName,
          image: previewUrl,
          hotspots,
        },
      ],
    };

    publishCustomStay(newStay, products);
    setPublishedStayId(stayId);

    try {
      const targetUrl = `${window.location.origin}/stays/${stayId}`;
      const qr = await QRCode.toDataURL(targetUrl, {
        width: 320,
        margin: 2,
        color: { dark: "#222222", light: "#FFFFFF" },
      });
      setQrDataUrl(qr);
    } catch {
      setQrDataUrl(null);
    }
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result);
      setPreviewUrl(url);
      setUploadedDataUrl(url);
      setDetected([]);
      setSelectedIdx(null);
      setPublishedStayId(null);
      setQrDataUrl(null);
      setErrorMsg(null);
      setNoticeMsg(null);
    };
    reader.readAsDataURL(file);
  };

  const handleAutoTag = async () => {
    setScanning(true);
    setPublishedStayId(null);
    setQrDataUrl(null);
    setErrorMsg(null);
    setNoticeMsg(null);
    try {
      const res = await fetch("/api/ai/auto-tag", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomName,
          imageDataUrl: uploadedDataUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error ?? "Scan failed");
        setDetected([]);
        return;
      }
      setDetected(data.detectedItems ?? []);
      setSelectedIdx((data.detectedItems ?? []).length > 0 ? 0 : null);
      setMode(data.mode ?? null);
      if (data.reason) {
        setNoticeMsg(data.reason);
      }
    } finally {
      setScanning(false);
    }
  };

  const updateItemPrice = (idx: number, price: number) => {
    setDetected((prev) =>
      prev.map((item, i) =>
        i === idx ? { ...item, estimatedPrice: Math.max(0, price) } : item
      )
    );
  };

  const addScannedToCart = (item: DetectedItem, idx: number) => {
    const matched = item.matchedProductId
      ? PRODUCTS[item.matchedProductId]
      : null;
    const product: Product = matched
      ? {
          ...matched,
          name: item.label,
          price: item.estimatedPrice,
        }
      : {
          id: `scanned-${idx}-${item.label.toLowerCase().replace(/\W+/g, "-")}`,
          name: item.label,
          brand: item.brandOrStyle || "Host Curated",
          category: item.category || "Decor",
          price: item.estimatedPrice,
          dimensions: "Verified from host photo",
          hostNote: `Tagged in ${roomName}`,
          image: previewUrl,
          affiliateCommissionPct: 12,
        };
    addItem(product, roomName, "Your Stay");
  };

  const estimatedCommission = detected.reduce(
    (acc, item) => acc + Math.round((item.estimatedPrice * 12) / 100),
    0
  );

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-canvas)]">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[var(--color-muted)]">
              Host onboarding automation
            </p>
            <h1 className="mt-1.5 text-2xl font-semibold text-[var(--color-ink)] sm:text-3xl">
              Host AI room auto-tagger
            </h1>
            <p className="mt-2 text-sm text-[var(--color-body)]">
              Upload any room photo. Gemini Vision scans the actual image,
              detects visible items, estimates retail price tags, and places
              hotspot pins automatically.
            </p>
          </div>

          <button
            type="button"
            onClick={handleAutoTag}
            disabled={scanning}
            className="btn-primary w-full px-5 py-3 text-sm sm:w-auto"
          >
            <Camera className="h-4 w-4" />
            {scanning ? "Scanning image..." : "Scan & tag price pins"}
          </button>
        </div>

        {errorMsg && (
          <div className="mb-6 flex items-center gap-2 rounded-[var(--radius-card)] border border-[var(--color-primary)] bg-[var(--color-surface-soft)] px-4 py-3 text-xs font-medium text-[var(--color-ink)]">
            <AlertCircle className="h-4 w-4 shrink-0 text-[var(--color-primary)]" />
            <span>{errorMsg}</span>
          </div>
        )}

        {noticeMsg && (
          <div className="mb-6 flex items-center gap-2 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-soft)] px-4 py-3 text-xs text-[var(--color-body)]">
            <AlertCircle className="h-4 w-4 shrink-0 text-[var(--color-muted)]" />
            <span>{noticeMsg}</span>
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Interactive Preview with Price-Tag Pins */}
          <div className="space-y-4 lg:col-span-7">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <input
                type="text"
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                className="w-full rounded-[var(--radius-control)] border border-[var(--color-border)] px-3.5 py-2 text-sm font-medium text-[var(--color-ink)] focus:border-[var(--color-ink)] focus:outline-none sm:w-auto sm:min-w-64"
                aria-label="Room name"
              />
              <label className="btn-secondary w-full cursor-pointer px-4 py-2 text-xs sm:w-auto">
                <Upload className="h-4 w-4" />
                Upload room photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUpload}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex justify-center rounded-[var(--radius-image)] bg-[var(--color-surface-soft)]">
              <div className="relative inline-block overflow-hidden rounded-[var(--radius-image)]">
                <img
                  src={previewUrl}
                  alt={roomName}
                  className="block max-h-[600px] w-auto max-w-full"
                />

                {detected.map((item, idx) => {
                  const isSelected = selectedIdx === idx;
                  return (
                    <button
                      key={`${item.label}-${idx}`}
                      type="button"
                      onClick={() => setSelectedIdx(idx)}
                      style={{ left: `${item.x}%`, top: `${item.y}%` }}
                      className={`group absolute -translate-x-1/2 -translate-y-1/2 transition-transform ${
                        isSelected ? "z-20 scale-110" : "z-10 hover:scale-105"
                      }`}
                    >
                      <div
                        className={`flex items-center gap-1.5 rounded-full border-2 border-white px-2.5 py-1 text-xs font-semibold text-white shadow-sm ${
                          isSelected
                            ? "bg-[var(--color-primary)]"
                            : "bg-[var(--color-ink)]/90"
                        }`}
                      >
                        <ShoppingBag className="h-3 w-3" />
                        <span>${item.estimatedPrice}</span>
                      </div>
                      <div className="pointer-events-none absolute top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-[var(--radius-control)] bg-[var(--color-ink)] px-2.5 py-1 text-xs font-medium text-white opacity-0 transition group-hover:opacity-100">
                        {item.label}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Panel: Detected Items, Editable Price Tags & QR Code */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-[var(--radius-card)] border border-[var(--color-border-soft)] bg-[var(--color-surface-soft)] p-4">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[var(--color-ink)]">
                  Detected price tags ({detected.length})
                </h2>
                {mode && (
                  <span className="rounded-full bg-[var(--color-canvas)] px-2.5 py-0.5 text-xs font-medium text-[var(--color-muted)]">
                    {mode === "gemini-live" ? "Gemini Vision live" : "Demo scan"}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-[var(--color-muted)]">
                Est. host commission per full-room order:{" "}
                <span className="font-semibold text-[var(--color-ink)]">
                  ${estimatedCommission}
                </span>
              </p>
            </div>

            {detected.length === 0 ? (
              <div className="rounded-[var(--radius-card)] border border-dashed border-[var(--color-border)] p-8 text-center text-xs text-[var(--color-muted)]">
                Upload a photo and click &ldquo;Scan &amp; tag price pins&rdquo;
                to detect items and generate interactive price tags.
              </div>
            ) : (
              <div className="space-y-3">
                {detected.map((item, idx) => {
                  const isSelected = selectedIdx === idx;
                  return (
                    <div
                      key={`${item.label}-${idx}`}
                      onClick={() => setSelectedIdx(idx)}
                      className={`cursor-pointer rounded-[var(--radius-card)] border p-3.5 transition ${
                        isSelected
                          ? "border-[var(--color-ink)] bg-[var(--color-surface-soft)]"
                          : "border-[var(--color-border-soft)] bg-[var(--color-canvas)] hover:border-[var(--color-border)]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <span className="text-xs text-[var(--color-muted)]">
                            {item.category} · Pin ({item.x}%, {item.y}%) ·{" "}
                            {Math.round(item.confidence * 100)}% match
                          </span>
                          <h3 className="text-sm font-semibold text-[var(--color-ink)]">
                            {item.label}
                          </h3>
                          <p className="text-xs text-[var(--color-muted)]">
                            {item.brandOrStyle}
                          </p>
                        </div>

                        <div className="flex items-center gap-1">
                          <span className="text-xs font-medium text-[var(--color-muted)]">
                            $
                          </span>
                          <input
                            type="number"
                            value={item.estimatedPrice}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) =>
                              updateItemPrice(idx, Number(e.target.value))
                            }
                            className="w-20 rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-canvas)] px-2 py-1 text-right text-xs font-semibold text-[var(--color-ink)]"
                            aria-label={`Price for ${item.label}`}
                          />
                        </div>
                      </div>

                      <div className="mt-2.5 flex justify-end">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            addScannedToCart(item, idx);
                          }}
                          className="btn-secondary px-3 py-1 text-xs"
                        >
                          Add to cart
                        </button>
                      </div>
                    </div>
                  );
                })}

                <div className="surface-modal p-4">
                  <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-[var(--radius-control)] bg-[var(--color-surface-soft)]">
                      {qrDataUrl ? (
                        <img
                          src={qrDataUrl}
                          alt={`QR code for ${roomName}`}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <QrCode className="h-8 w-8 text-[var(--color-ink)]" />
                      )}
                    </div>
                    <div className="flex-1">
                      <h4 className="text-xs font-semibold text-[var(--color-ink)]">
                        {publishedStayId
                          ? "Room published & QR ready"
                          : "Nightstand QR card ready"}
                      </h4>
                      <p className="text-xs text-[var(--color-muted)]">
                        {publishedStayId
                          ? "Guests can scan this QR code or browse your stay on the home page."
                          : `Publish to save "${roomName}" and generate a scannable QR code.`}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handlePublishRoom}
                      className="btn-secondary w-full px-3.5 py-2 text-xs sm:w-auto"
                    >
                      {publishedStayId ? (
                        <span className="flex items-center gap-1">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Published
                        </span>
                      ) : (
                        "Publish room"
                      )}
                    </button>
                  </div>

                  {publishedStayId && (
                    <div className="mt-3 flex flex-wrap gap-2 border-t border-[var(--color-border-soft)] pt-3">
                      {qrDataUrl && (
                        <a
                          href={qrDataUrl}
                          download={`${publishedStayId}-qr.png`}
                          className="btn-secondary flex-1 px-3 py-2 text-xs"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Download QR (PNG)
                        </a>
                      )}
                      <Link
                        href={`/stays/${publishedStayId}`}
                        className="btn-primary flex-1 px-3 py-2 text-xs"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        View live stay
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
