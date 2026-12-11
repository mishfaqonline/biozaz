"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { allProducts } from "../assets/products";
import { getProductSlug } from "../utils/slug";
import { normalizeImageSrc } from "../utils/image";
import { filterProducts, getProductCategories } from "../lib/productSearch";
import ClientPrice from "./ClientPrice";
import SectionHeader from "./ui/SectionHeader";
import Badge from "./ui/Badge";

const ProductsSection = ({
  products = allProducts,
  initialCategory = "All",
  initialSearch = ""
}) => {
  const router = useRouter();
  const pathname = usePathname();
  const urlTimer = useRef(null);
  const [filter, setFilter] = useState(initialCategory);
  const [search, setSearch] = useState(initialSearch);
  const categories = useMemo(() => getProductCategories(products), [products]);

  const filteredProducts = useMemo(
    () => filterProducts(products, { category: filter, search }),
    [products, filter, search]
  );

  useEffect(() => () => clearTimeout(urlTimer.current), []);

  const syncUrl = (nextCategory, nextSearch) => {
    clearTimeout(urlTimer.current);
    urlTimer.current = setTimeout(() => {
      const params = new URLSearchParams();
      if (nextCategory && nextCategory !== "All") params.set("category", nextCategory);
      if (nextSearch.trim()) params.set("search", nextSearch.trim());
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    }, 250);
  };

  const changeCategory = (category) => {
    setFilter(category);
    syncUrl(category, search);
  };

  const changeSearch = (value) => {
    setSearch(value);
    syncUrl(filter, value);
  };

  return (
    <div id="products" className="max-w-6xl mx-auto py-20 px-4">
      <SectionHeader
        title="Our Products"
        subtitle="Explore imaging, diagnostic and healthcare IT solutions."
      />

      <div className="flex flex-wrap gap-3 mb-8 items-center" role="group" aria-label="Filter products by category">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            aria-pressed={filter === cat}
            onClick={() => changeCategory(cat)}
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
            onChange={(e) => changeSearch(e.target.value)}
            className="input w-full md:w-64"
          />
        </div>
      </div>

      <p className="mb-6 text-sm text-slate-600" aria-live="polite">
        Showing {filteredProducts.length} of {products.length} products
        {filter !== "All" ? ` in ${filter}` : ""}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {filteredProducts.length === 0 ? (
          <p className="col-span-full text-center text-slate-600">
            No products match this search. Try another term or category.
          </p>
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
              <div className="overflow-hidden rounded-t-2xl h-64 group">
                <Link href={`/products/${slug}`} className="relative block h-full w-full">
                  <Image
                    src={imageSrc}
                    alt={product.imageAlts?.[0] || product.name}
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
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
                  <ClientPrice productId={product.id} className="shrink-0" />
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
