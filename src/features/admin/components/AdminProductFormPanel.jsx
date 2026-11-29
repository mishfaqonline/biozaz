"use client";

import React from "react";
import AdminSidebar from "./AdminSidebar";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import OverlayPanel from "../../../components/ui/OverlayPanel";

export default function AdminProductFormPanel({
  activePanel,
  openPanel,
  onClose,
  form,
  setForm,
  specsText,
  setSpecsText,
  inputClass,
  labelClass,
  saveProduct,
  handleUpload,
  autoFillSeo,
  SHOW_SEO_FIELDS,
  slugify,
  loading,
  error
}) {
  return (
    <OverlayPanel
      title="Add / Edit Product"
      onClose={onClose}
      sidebar={<AdminSidebar activePanel={activePanel} openPanel={openPanel} />}
    >
      <Card className="p-6">
        <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="ID (number)"
                    className={inputClass}
                    value={form.id}
                    onChange={(e) => setForm({ ...form, id: Number(e.target.value) || "" })}
                  />
                  <input
                    type="text"
                    placeholder="Name"
                    className={inputClass}
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                  <input
                    type="text"
                    placeholder="Category"
                    className={inputClass}
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  />
                  <input
                    type="text"
                    placeholder="Slug"
                    className={inputClass}
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  />
                  <input
                    type="number"
                    placeholder="Client Price (discounted)"
                    className={inputClass}
                    value={form.clientPrice}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        clientPrice: e.target.value === "" ? "" : Number(e.target.value)
                      })
                    }
                  />
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, slug: slugify(form.name) })}
                    className="text-sm text-sky-700 underline md:col-span-2 text-left"
                  >
                    Auto-generate slug from name
                  </button>
                </div>
                {SHOW_SEO_FIELDS && (
                  <>
                    <button
                      type="button"
                      onClick={autoFillSeo}
                      className="text-sm text-teal-700 underline"
                    >
                      Auto-generate SEO
                    </button>
                    <textarea
                      placeholder="Meta Description"
                      className={inputClass}
                      rows={3}
                      value={form.metaDescription}
                      onChange={(e) => setForm({ ...form, metaDescription: e.target.value })}
                    />
                  </>
                )}
                <textarea
                  placeholder="Full Details"
                  className={inputClass}
                  rows={3}
                  value={form.fullDetails}
                  onChange={(e) => setForm({ ...form, fullDetails: e.target.value })}
                />
                <div className="space-y-2">
                  <label className={labelClass}>Upload Product Image</label>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => handleUpload(e.target.files?.[0])}
                    className={inputClass}
                  />
                  <label className={labelClass}>Images (comma-separated URLs)</label>
                  <textarea
                    className={inputClass}
                    rows={2}
                    value={form.images.join(",")}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        images: e.target.value
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean)
                      })
                    }
                  />
                </div>
                {SHOW_SEO_FIELDS && (
                  <textarea
                    placeholder="Image Alts (comma-separated)"
                    className={inputClass}
                    rows={2}
                    value={form.imageAlts.join(",")}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        imageAlts: e.target.value
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean)
                      })
                    }
                  />
                )}
                <textarea
                  placeholder="Short Specs (comma-separated)"
                  className={inputClass}
                  rows={2}
                  value={form.shortSpecs.join(",")}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      shortSpecs: e.target.value
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean)
                    })
                  }
                />
                <textarea
                  placeholder="Features (comma-separated)"
                  className={inputClass}
                  rows={3}
                  value={form.features.join(",")}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      features: e.target.value
                        .split(",")
                        .map((s) => s.trim())
                        .filter(Boolean)
                    })
                  }
                />
                {SHOW_SEO_FIELDS && (
                  <textarea
                    placeholder="Keywords (comma-separated)"
                    className={inputClass}
                    rows={2}
                    value={form.keywords.join(",")}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        keywords: e.target.value
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean)
                      })
                    }
                  />
                )}
                <textarea
                  placeholder="Specs JSON"
                  className={inputClass}
                  rows={4}
                  value={specsText}
                  onChange={(e) => setSpecsText(e.target.value)}
                />
                <Button onClick={saveProduct} className="w-full" disabled={loading}>
                  {loading ? "Saving..." : "Save Product"}
                </Button>
                {error && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                    {error}
                  </div>
                )}
        </div>
      </Card>
    </OverlayPanel>
  );
}
