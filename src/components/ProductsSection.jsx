"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { allProducts } from "../assets/products";
import { getProductSlug } from "../utils/slug";
import { normalizeImageSrc } from "../utils/image";
import ClientPrice from "./ClientPrice";
import SectionHeader from "./ui/SectionHeader";
import Badge from "./ui/Badge";

const ProductsSection = ({ products = allProducts }) => {
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState(() => {
    if (typeof window === "undefined") return "";
    return new URLSearchParams(window.location.search).get("search") || "";
  });
  const categories = useMemo(
    () => ["All", ...Array.from(new Set(products.map((product) => product.category).filter(Boolean)))],
    [products]
  );

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesFilter = filter === "All" || product.category === filter;
      const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase());
      return matchesFilter && matchesSearch;
    });
  }, [filter, search, products]);

  return (
    <div id="products" className="max-w-6xl mx-auto py-20 px-4">
      <SectionHeader
        title="Our Products"
        subtitle="Explore trusted imaging, skincare, and healthcare IT solutions."
      />

      <div className="flex flex-wrap gap-3 mb-8 items-center">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-4 py-2 rounded-full border transition text-sm font-semibold ${
              filter === cat
                ? "bg-sky-600 text-white border-sky-600"
                : "bg-white text-slate-700 border-slate-200 hover:bg-sky-50"
            }`}
          >
            {cat}
          </button>
        ))}

        <div className="w-full md:w-auto md:ml-auto">
          <input
            type="text"
            aria-label="Search Biozaz products"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input w-full md:w-64"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {filteredProducts.length === 0 ? (
          <p className="col-span-full text-center text-slate-600">No products found.</p>
        ) : (
          filteredProducts.map((product, index) => {
            const slug = getProductSlug(product);
            const imageSrc = normalizeImageSrc(product.images?.[0]);
            return (
            <div
              key={product.id}
              id={slug}
              className="relative bg-white border border-slate-200 rounded-2xl shadow-sm transition-transform hover:-translate-y-1 hover:shadow-md"
            >
              <div className="overflow-hidden rounded-t-2xl h-64 group relative">
                <Link href={`/products/${slug}`}>
                  <Image
                    src={imageSrc}
                    alt={product.imageAlts?.[0] || product.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    priority={index < 3}
                  />
                </Link>
              </div>
              <div className="p-5">
                <Badge variant="sky">{product.category}</Badge>
                <div className="mt-3 flex items-start justify-between gap-3">
                  <h3 className="text-xl font-bold text-slate-900 leading-tight">
                    {product.name}
                  </h3>
                  <ClientPrice
                    price={product.clientPrice ?? product.client_price}
                    className="shrink-0"
                  />
                </div>
                <ul className="text-slate-600 text-sm space-y-1 mt-3">
                  {(product.shortSpecs || product.short_specs || []).slice(0, 4).map((spec, i) => (
                    <li key={i} className="flex items-center hover:text-slate-800 transition">
                      <span className="w-2 h-2 bg-sky-600 rounded-full mr-2"></span>
                      {spec}
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/products/${slug}`}
                  className="mt-5 w-full bg-gradient-to-r from-teal-600 to-sky-600 hover:from-teal-700 hover:to-sky-700 text-white py-2 rounded-2xl font-semibold shadow-sm transition inline-flex items-center justify-center"
                >
                  View Details
                </Link>
              </div>
            </div>
          );
        })
        )}
      </div>
    </div>
  );
};

export default ProductsSection;
