"use client";

import React from "react";
import AdminSidebar from "./AdminSidebar";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import OverlayPanel from "../../../components/ui/OverlayPanel";
import EmptyState from "../../../components/ui/EmptyState";
import Skeleton from "../../../components/ui/Skeleton";
import Badge from "../../../components/ui/Badge";

export default function AdminProductListPanel({
  activePanel,
  openPanel,
  onClose,
  inputClass,
  productQuery,
  setProductQuery,
  pagedProducts,
  deleteProduct,
  handleEditProduct,
  loading,
  productPage,
  totalProductPages,
  setProductPage
}) {
  return (
    <OverlayPanel
      title="Products"
      onClose={onClose}
      sidebar={<AdminSidebar activePanel={activePanel} openPanel={openPanel} />}
    >
      <Card className="p-6">
        <input
          className={`${inputClass} mb-4`}
          placeholder="Search products by name, category, or slug"
          value={productQuery}
          onChange={(e) => setProductQuery(e.target.value)}
        />
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="p-3">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-3 w-1/3 mt-2" />
              </Card>
            ))}
          </div>
        ) : pagedProducts.length === 0 ? (
          <EmptyState title="No products found" description="Try a different search term." />
        ) : (
          <div className="space-y-3 max-h-[70vh] overflow-auto">
            {pagedProducts.map((p) => (
              <Card key={p.id} className="p-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <strong className="text-slate-900">{p.name}</strong>
                  <div className="mt-2 flex items-center gap-2">
                    <Badge variant="sky">{p.category || "Category"}</Badge>
                    <span className="text-xs text-slate-500">
                      Updated:{" "}
                      {p.updated_at || p.created_at
                        ? new Date(p.updated_at || p.created_at).toLocaleDateString()
                        : "—"}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => deleteProduct(p.id)}
                  className="text-red-600 text-sm"
                  disabled={loading}
                >
                  Delete
                </button>
              </div>
              <div className="mt-2 flex gap-2">
                <button
                  onClick={() => handleEditProduct(p)}
                  className="text-sky-700 text-sm underline"
                >
                  Edit
                </button>
              </div>
            </Card>
            ))}
          </div>
        )}
        <div className="flex items-center justify-between mt-4 text-xs text-slate-500">
          <span>
            Page {productPage} of {totalProductPages}
          </span>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              className="px-3"
              onClick={() => setProductPage((p) => Math.max(1, p - 1))}
              disabled={productPage === 1}
            >
              Prev
            </Button>
            <Button
              type="button"
              variant="secondary"
              className="px-3"
              onClick={() => setProductPage((p) => Math.min(totalProductPages, p + 1))}
              disabled={productPage === totalProductPages}
            >
              Next
            </Button>
          </div>
        </div>
      </Card>
    </OverlayPanel>
  );
}
