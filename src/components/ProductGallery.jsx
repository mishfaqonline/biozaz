"use client";

import React, { useState } from "react";
import Image from "next/image";
import { normalizeImageSrc } from "../utils/image";

export default function ProductGallery({ images = [], alts = [], name = "Product" }) {
  const normalized = (images || []).map((img) => normalizeImageSrc(img)).filter(Boolean);
  const [index, setIndex] = useState(0);
  const active = normalized[index] || normalized[0] || "";
  const activeAlt = alts?.[index] || alts?.[0] || name;

  if (!active) {
    return (
      <div className="flex aspect-[4/3] items-center justify-center rounded-card border border-line bg-canvas text-sm text-muted">
        Image unavailable
      </div>
    );
  }

  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-card border border-line bg-white">
        <Image
          src={active}
          alt={activeAlt}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-contain p-4"
        />
      </div>
      {normalized.length > 1 ? (
        <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-5">
          {normalized.map((src, i) => (
            <button
              key={`${src}-${i}`}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show image ${i + 1}`}
              aria-current={i === index ? "true" : undefined}
              className={`relative aspect-square overflow-hidden rounded-md border bg-white ${
                i === index ? "border-brand-teal ring-2 ring-brand-teal/20" : "border-line hover:border-slate-300"
              }`}
            >
              <Image src={src} alt={alts?.[i] || `${name} image ${i + 1}`} fill sizes="96px" className="object-contain p-1.5" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
