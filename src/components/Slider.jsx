"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

const Slider = ({ images = [] }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduceMotion(media.matches);
    update();
    media.addEventListener?.("change", update);
    return () => media.removeEventListener?.("change", update);
  }, []);

  useEffect(() => {
    if (!images.length || paused || reduceMotion) return undefined;
    const interval = setInterval(() => {
      setCurrentIndex((previous) => (previous + 1) % images.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [images.length, paused, reduceMotion]);

  const goToPrevious = useCallback(() => {
    if (!images.length) return;
    setCurrentIndex((previous) => (previous === 0 ? images.length - 1 : previous - 1));
  }, [images.length]);

  const goToNext = useCallback(() => {
    if (!images.length) return;
    setCurrentIndex((previous) => (previous + 1) % images.length);
  }, [images.length]);

  const currentImage = images[currentIndex];
  if (!currentImage) return null;

  return (
    <div className="group relative overflow-hidden rounded-card border border-line bg-white" aria-label="Featured Biozaz equipment images">
      <div className="relative h-72 sm:h-96">
        <Image
          src={currentImage}
          alt="Biozaz medical equipment and healthcare technology"
          fill
          priority
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover"
        />
      </div>

      <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-gradient-to-t from-[#102A43]/75 to-transparent p-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goToPrevious}
            aria-label="Previous image"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-white/90 text-ink hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={goToNext}
            aria-label="Next image"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-white/90 text-ink hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setPaused((value) => !value)}
            aria-label={paused || reduceMotion ? "Play slideshow" : "Pause slideshow"}
            aria-pressed={paused || reduceMotion}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-white/90 text-ink hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-teal"
          >
            {paused || reduceMotion ? <Play className="h-4 w-4" aria-hidden="true" /> : <Pause className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>

        <div className="flex items-center gap-2" aria-label="Slide selection">
          {images.map((_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => setCurrentIndex(index)}
              aria-label={`Show slide ${index + 1}`}
              aria-current={index === currentIndex ? "true" : undefined}
              className={`h-2.5 rounded-full transition-all ${
                index === currentIndex ? "w-7 bg-white" : "w-2.5 bg-white/60 hover:bg-white"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default React.memo(Slider);
