"use client";

import React, { useEffect, useState, useCallback } from "react";
import { ArrowBigRightIcon, ChevronLeft, ChevronRight, MessageCircle, X } from "lucide-react";
import { allProducts } from "../assets/products";
import Card from "./ui/Card";
import Button from "./ui/Button";

function ProductModal({ product, onClose }) {
// Safe initialization
const initialCategory = product?.category || "All";
const [currentImage, setCurrentImage] = useState(0);
const [currentCategory, setCurrentCategory] = useState(initialCategory);
const [currentProductIndex, setCurrentProductIndex] = useState(0);

// Filter products for current category
const filteredCategoryProducts = allProducts.filter(
(p) => currentCategory === "All" || p.category === currentCategory
);

const currentProduct =
filteredCategoryProducts[currentProductIndex] || { images: [], name: "", features: [], specs: {}, fullDetails: "" };

// Lock scroll when modal is open
useEffect(() => {
document.body.style.overflow = "hidden";
return () => (document.body.style.overflow = "auto");
}, []);

const handleClose = useCallback(() => onClose(), [onClose]);

if (!product) return null;

// Image navigation
const prevImage = () =>
setCurrentImage((prev) =>
currentProduct.images?.length
? (prev === 0 ? currentProduct.images.length - 1 : prev - 1)
: 0
);
const nextImage = () =>
setCurrentImage((prev) =>
currentProduct.images?.length
? (prev === currentProduct.images.length - 1 ? 0 : prev + 1)
: 0
);

// Next product in category
const nextProduct = () => {
if (!filteredCategoryProducts.length) return;
setCurrentProductIndex((prev) => (prev + 1) % filteredCategoryProducts.length);
setCurrentImage(0);
};

// Unique categories with "All" at the start
const categories = ["All", ...new Set(allProducts.map((p) => p.category))];

return (
  <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex justify-center items-center p-4">
    <Card className="relative w-full max-w-7xl h-full md:h-[90vh] flex flex-col md:flex-row gap-4 rounded-3xl border border-slate-200 shadow-xl overflow-hidden">

    {/* LEFT: IMAGE + NAME + Buttons */}
    <div className="flex-1 flex flex-col gap-3 p-4 md:p-6">
      {/* Image */}
      {currentProduct.images?.length > 0 && (
        <div className="relative w-full h-[35vh] md:h-[50%] flex items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
          {/* eslint-disable-next-line @next/next/no-img-element -- dynamic local/remote product image in fixed container; next/image would require layout/size changes */}
          <img
            src={currentProduct.images?.[currentImage]?.src || currentProduct.images?.[currentImage]}
            alt={currentProduct.imageAlts?.[currentImage] || currentProduct.name}
            className="w-full h-full object-contain transition-transform"
          />
          {currentProduct.images.length > 1 && (
            <>
              <button
                onClick={prevImage}
                aria-label="Show previous product image"
                className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/90 text-slate-700 p-2 rounded-full shadow hover:bg-white transition"
              >
                <ChevronLeft />
              </button>
              <button
                onClick={nextImage}
                aria-label="Show next product image"
                className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/90 text-slate-700 p-2 rounded-full shadow hover:bg-white transition"
              >
                <ChevronRight />
              </button>
            </>
          )}
        </div>
      )}

      {/* Product Name */}
      <h2 className="text-slate-900 font-bold mt-2 text-center text-[clamp(16px,2.5vw,28px)]">
        {currentProduct.name}
      </h2>

      {/* WhatsApp & Next Product Buttons */}
      <div className="flex justify-center gap-4 mt-2">
        <Button
          as="a"
          href={`https://wa.me/923364446339?text=Hello, I'm interested in ${encodeURIComponent(currentProduct.name)}`}
          target="_blank"
          rel="noreferrer"
          className="px-5 py-2 flex items-center justify-center gap-2"
        >
          Get Quote <MessageCircle size={18} />
        </Button>
        {filteredCategoryProducts.length > 1 && (
          <Button variant="secondary" className="px-5 py-2 flex items-center justify-center gap-2" onClick={nextProduct}>
            Next  <ArrowBigRightIcon size={18} />
          </Button>
        )}
      </div>

      {/* Product Dots */}
      {filteredCategoryProducts.length > 1 && (
        <div className="flex gap-2 mt-2 justify-center items-center">
          {filteredCategoryProducts.map((p, idx) => (
            <button
              key={p.id}
              onClick={() => {
                setCurrentProductIndex(idx);
                setCurrentImage(0);
              }}
              aria-label={`Show ${p.name}`}
              className={`slider-dot w-3 h-3 rounded-full transition-all duration-300 ${
                idx === currentProductIndex
                  ? "active"
                  : "bg-gray-400 hover:bg-teal-400"
              }`}
            ></button>
          ))}
        </div>
      )}

      {/* Category Navigation */}
      <div className="flex gap-3 mt-3 justify-center items-center flex-wrap">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => {
              setCurrentCategory(cat);
              setCurrentProductIndex(0);
              setCurrentImage(0);
            }}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
              currentCategory === cat
                ? "bg-sky-600 text-white shadow-sm"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>
    </div>

    {/* RIGHT: Features & Details */}
    <div className="flex-1 flex flex-col p-4 md:p-6 overflow-hidden">
      <Card className="w-full h-full rounded-2xl border border-slate-200 p-4 overflow-auto">
        <h3 className="text-slate-900 font-bold text-[clamp(12px,1.5vw,18px)] mb-2">
          Features & Functions
        </h3>
        <ul className="text-slate-700 text-[clamp(12px,1.2vw,16px)] space-y-1 mb-4">
          {currentProduct.features?.map((f, i) => (
            <li key={i}>{f}</li>
          ))}
        </ul>

        <h3 className="text-slate-900 font-bold text-[clamp(12px,1.5vw,18px)] mb-2">
          Technical Specs
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-slate-700 text-[clamp(10px,1vw,14px)] mb-4">
          {currentProduct.specs &&
            Object.entries(currentProduct.specs).map(([key, value]) => (
              <div key={key}>
                <strong className="text-slate-900 capitalize">{key}:</strong> {value}
              </div>
            ))}
        </div>

        <h3 className="text-slate-900 font-bold text-[clamp(12px,1.5vw,18px)] mb-2">
          Full Details
        </h3>
        <p className="text-slate-700 text-[clamp(12px,1.2vw,16px)]">
          {currentProduct.fullDetails}
        </p>
      </Card>
    </div>

    {/* Close Button */}
    <button
      onClick={handleClose}
      aria-label="Close product details"
      className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-700 shadow hover:bg-slate-50 transition"
    >
      <X size={20} />
    </button>
    </Card>
  </div>
);
}

export default React.memo(ProductModal);
