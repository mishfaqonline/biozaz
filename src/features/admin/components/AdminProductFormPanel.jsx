"use client";

import React from "react";
import { ImagePlus, Save, Sparkles, X } from "lucide-react";
import Button from "../../../components/ui/Button";
import AdminPanel from "./AdminPanel";
import AdminPageHeader from "./AdminPageHeader";

const toList = (value) => (Array.isArray(value) ? value : []);

export default function AdminProductFormPanel({
  onClose,
  form,
  setForm,
  specsText,
  setSpecsText,
  inputClass = "admin-input",
  labelClass = "admin-label",
  saveProduct,
  handleUpload,
  autoFillSeo,
  SHOW_SEO_FIELDS,
  slugify,
  loading,
  error
}) {
  const images = toList(form.images);
  const shortSpecs = toList(form.shortSpecs);
  const features = toList(form.features);
  const keywords = toList(form.keywords);
  const imageAlts = toList(form.imageAlts);

  return (
    <div className="admin-view">
      <AdminPageHeader
        eyebrow="Catalogue"
        title={form.id ? "Edit product" : "Add product"}
        description="Create a complete product record. Existing API validation and SEO generation are preserved."
        actions={
          onClose ? (
            <Button
              type="button"
              variant="secondary"
              className="min-h-[42px] px-4 py-2.5"
              onClick={onClose}
            >
              <X className="mr-1.5 h-4 w-4" aria-hidden="true" />
              Close
            </Button>
          ) : null
        }
      />

      <form
        onSubmit={(event) => {
          event.preventDefault();
          saveProduct();
        }}
      >
        <AdminPanel
          title="Product details"
          description="Fields marked with an asterisk are required by the product API."
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="admin-product-id">
                Product ID (optional)
              </label>
              <input
                id="admin-product-id"
                type="text"
                inputMode="numeric"
                placeholder="Database id"
                className={inputClass}
                value={form.id}
                onChange={(event) =>
                  setForm({ ...form, id: Number(event.target.value) || "" })
                }
              />
              <p className="mt-1 text-[11px] text-slate-500">Leave blank when creating a product.</p>
            </div>

            <div>
              <label className={labelClass} htmlFor="admin-product-name">
                Product name <span className="text-rose-600">*</span>
              </label>
              <input
                id="admin-product-name"
                type="text"
                placeholder="e.g. Portable ultrasound system"
                className={inputClass}
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                required
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="admin-product-category">
                Category <span className="text-rose-600">*</span>
              </label>
              <input
                id="admin-product-category"
                type="text"
                placeholder="e.g. Ultrasound"
                className={inputClass}
                value={form.category}
                onChange={(event) => setForm({ ...form, category: event.target.value })}
                required
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="admin-product-slug">
                URL slug
              </label>
              <div className="flex gap-2">
                <input
                  id="admin-product-slug"
                  type="text"
                  placeholder="portable-ultrasound-system"
                  className={inputClass}
                  value={form.slug}
                  onChange={(event) => setForm({ ...form, slug: event.target.value })}
                />
                <button
                  type="button"
                  onClick={() => setForm({ ...form, slug: slugify(form.name) })}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-admin-line bg-white px-3 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Auto
                </button>
              </div>
            </div>

            <div>
              <label className={labelClass} htmlFor="admin-product-price">
                Client price
              </label>
              <input
                id="admin-product-price"
                type="number"
                min="0"
                step="any"
                placeholder="Private price shown to clients"
                className={inputClass}
                value={form.clientPrice}
                onChange={(event) =>
                  setForm({
                    ...form,
                    clientPrice: event.target.value === "" ? "" : Number(event.target.value)
                  })
                }
              />
              <p className="mt-1 text-[11px] text-slate-500">
                This value is only returned to authorized clients and admins.
              </p>
            </div>

            <div>
              <label className={labelClass} htmlFor="admin-product-details">
                Full details
              </label>
              <textarea
                id="admin-product-details"
                placeholder="Describe the product for the public detail page"
                className={inputClass}
                rows={3}
                value={form.fullDetails}
                onChange={(event) => setForm({ ...form, fullDetails: event.target.value })}
              />
            </div>
          </div>
        </AdminPanel>

        <AdminPanel
          className="mt-5"
          title="Media and specifications"
          description="Upload images, then refine the comma-separated lists and JSON specs."
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="md:col-span-2">
              <label className={labelClass} htmlFor="admin-product-image-upload">
                Upload product image
              </label>
              <label
                htmlFor="admin-product-image-upload"
                className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-admin-line bg-slate-50/60 px-4 py-4 transition-colors hover:border-admin-blue/40 hover:bg-admin-blue-soft/40"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white text-admin-blue shadow-sm">
                  <ImagePlus className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-slate-700">
                    Choose a JPEG, PNG or WebP image
                  </span>
                  <span className="block text-xs text-slate-500">
                    The existing upload validation and bucket policy still apply.
                  </span>
                </span>
                <input
                  id="admin-product-image-upload"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(event) => handleUpload(event.target.files?.[0])}
                  className="sr-only"
                  disabled={loading}
                />
              </label>
            </div>

            <div className="md:col-span-2">
              <label className={labelClass} htmlFor="admin-product-images">
                Image URLs (comma-separated)
              </label>
              <textarea
                id="admin-product-images"
                className={inputClass}
                rows={2}
                value={images.join(",")}
                onChange={(event) =>
                  setForm({
                    ...form,
                    images: event.target.value
                      .split(",")
                      .map((value) => value.trim())
                      .filter(Boolean)
                  })
                }
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="admin-product-short-specs">
                Short specs (comma-separated)
              </label>
              <textarea
                id="admin-product-short-specs"
                className={inputClass}
                rows={2}
                value={shortSpecs.join(",")}
                onChange={(event) =>
                  setForm({
                    ...form,
                    shortSpecs: event.target.value
                      .split(",")
                      .map((value) => value.trim())
                      .filter(Boolean)
                  })
                }
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="admin-product-features">
                Features (comma-separated)
              </label>
              <textarea
                id="admin-product-features"
                className={inputClass}
                rows={2}
                value={features.join(",")}
                onChange={(event) =>
                  setForm({
                    ...form,
                    features: event.target.value
                      .split(",")
                      .map((value) => value.trim())
                      .filter(Boolean)
                  })
                }
              />
            </div>

            <div className="md:col-span-2">
              <label className={labelClass} htmlFor="admin-product-specs">
                Specs JSON
              </label>
              <textarea
                id="admin-product-specs"
                className={`${inputClass} font-mono text-xs`}
                rows={5}
                value={specsText}
                onChange={(event) => setSpecsText(event.target.value)}
                spellCheck="false"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                Must be a valid JSON object. Validation runs before the product is saved.
              </p>
            </div>

            {SHOW_SEO_FIELDS ? (
              <>
                <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-admin-line bg-slate-50/70 px-3 py-2">
                  <p className="text-xs font-medium text-slate-500">
                    SEO fields can be generated from the product content.
                  </p>
                  <button
                    type="button"
                    onClick={autoFillSeo}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-admin-blue"
                  >
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    Auto-generate SEO
                  </button>
                </div>
                <div className="md:col-span-2">
                  <label className={labelClass} htmlFor="admin-product-meta-description">
                    Meta description
                  </label>
                  <textarea
                    id="admin-product-meta-description"
                    className={inputClass}
                    rows={3}
                    value={form.metaDescription}
                    onChange={(event) => setForm({ ...form, metaDescription: event.target.value })}
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="admin-product-keywords">
                    Keywords (comma-separated)
                  </label>
                  <textarea
                    id="admin-product-keywords"
                    className={inputClass}
                    rows={2}
                    value={keywords.join(",")}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        keywords: event.target.value
                          .split(",")
                          .map((value) => value.trim())
                          .filter(Boolean)
                      })
                    }
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="admin-product-image-alts">
                    Image alt text (comma-separated)
                  </label>
                  <textarea
                    id="admin-product-image-alts"
                    className={inputClass}
                    rows={2}
                    value={imageAlts.join(",")}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        imageAlts: event.target.value
                          .split(",")
                          .map((value) => value.trim())
                          .filter(Boolean)
                      })
                    }
                  />
                </div>
              </>
            ) : null}
          </div>

          {error ? (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
            >
              {error}
            </div>
          ) : null}

          <div className="mt-5 flex flex-col-reverse gap-2 border-t border-admin-line/70 pt-4 sm:flex-row sm:justify-end">
            {onClose ? (
              <Button
                type="button"
                variant="secondary"
                className="min-h-[42px] px-4 py-2.5"
                onClick={onClose}
                disabled={loading}
              >
                Cancel
              </Button>
            ) : null}
            <Button
              type="submit"
              className="min-h-[42px] px-4 py-2.5"
              disabled={loading}
            >
              <Save className="mr-1.5 h-4 w-4" aria-hidden="true" />
              {loading ? "Saving…" : "Save product"}
            </Button>
          </div>
        </AdminPanel>
      </form>
    </div>
  );
}
