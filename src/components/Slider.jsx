"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

const Slider = ({ images }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (!images.length) return undefined;
    const interval = setInterval(() => {
      setCurrentIndex((previous) => (previous + 1) % images.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [images.length]);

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
    <div className="relative rounded-xl overflow-hidden shadow-lg group">
      <div className="relative h-72 md:h-96">
        <Image
          src={currentImage}
          alt="Biozaz medical equipment and healthcare technology"
          fill
          priority
          sizes="(max-width: 768px) 100vw, 50vw"
          className="object-cover transition-all duration-700 ease-in-out"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 via-slate-900/10 to-transparent" />
      </div>

      <button
        type="button"
        onClick={goToPrevious}
        aria-label="Show previous Biozaz equipment image"
        className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-slate-800 p-2 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>
      <button
        type="button"
        onClick={goToNext}
        aria-label="Show next Biozaz equipment image"
        className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-slate-800 p-2 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <ChevronRight className="w-6 h-6" />
      </button>

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2">
        {images.map((_, index) => (
          <button
            key={index}
            type="button"
            onClick={() => setCurrentIndex(index)}
            aria-label={`Show Biozaz equipment slide ${index + 1}`}
            aria-current={index === currentIndex ? "true" : undefined}
            className={`w-3 h-3 rounded-full transition-all ${
              index === currentIndex ? "bg-sky-600 w-8" : "bg-white/60 hover:bg-white"
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default React.memo(Slider);
