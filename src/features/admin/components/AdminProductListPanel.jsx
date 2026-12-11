"use client";

import React from "react";
import { PackageSearch, Pencil, Trash2 } from "lucide-react";
import Button from "../../../components/ui/Button";
import AdminPanel from "./AdminPanel";
import AdminPagination from "./AdminPagination";
import AdminEmptyState from "./AdminEmptyState";
import AdminPageHeader from "./AdminPageHeader";
import AdminToolbar, { AdminFilter, AdminSearch } from "./AdminToolbar";
import AdminStatusBadge from "./AdminStatusBadge";

const formatPrice = (value) => {
  if (value === "" || value === null || value === undefined) return "—";
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return "—";
  return numeric.toLocaleString("en-US", { maximumFractionDigits: 2 });
};

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
};

export default function AdminProductListPanel({
  products = [],
  pagedProducts = [],
  productQuery,
  setProductQuery,
  productCategory,
  setProductCategory,
  productSort,
  setProductSort,
  productCategories = [],
  productPage,
  totalProductPages,
  setProductPage,
  productsPerPage = 8,
  filteredCount = 0,
  deleteProduct,
  handleEditProduct,
  requestConfirm,
  loading,
  onAddProduct,
  onRefresh,
  error = ""
}) {
  const confirmDelete = (product) => {
    const action = () => deleteProduct(product.id);
    if (requestConfirm) {
      requestConfirm({
        title: "Delete product?",
        description: `"${product.name}" will be removed from the catalogue. This cannot be undone.`,
        confirmLabel: "Delete product",
        tone: "danger",
        onConfirm: action
      });
      return;
    }
    action();
  };

  return (
    <div className="admin-view">
      <AdminPageHeader
        eyebrow="Catalogue"
        title="Products"
        description="Search, filter and maintain every product listing. Changes are written to Supabase immediately."
        actions={
          <>
            <Button
              type="button"
              variant="secondary"
              className="min-h-[42px] px-4 py-2.5"
              onClick={onRefresh}
              disabled={loading}
            >
              Refresh
            </Button>
            <Button
              type="button"
              className="min-h-[42px] px-4 py-2.5"
              onClick={onAddProduct}
            >
              Add product
            </Button>
          </>
        }
      />

      <AdminPanel bodyClassName="p-4 sm:p-5">
        <AdminToolbar
          resultLabel={`${filteredCount} product${filteredCount === 1 ? "" : "s"} found`}
        >
          <AdminSearch
            value={productQuery}
            onChange={setProductQuery}
            placeholder="Search products by name, category or slug"
            label="Search products"
          />
          <AdminFilter
            label="Filter products by category"
            value={productCategory}
            onChange={setProductCategory}
            options={[
              { value: "all", label: "All categories" },
              ...productCategories.map((category) => ({ value: category, label: category }))
            ]}
          />
          <AdminFilter
            label="Sort products"
            value={productSort}
            onChange={setProductSort}
            options={[
              { value: "updated-desc", label: "Recently updated" },
              { value: "name-asc", label: "Name A–Z" },
              { value: "name-desc", label: "Name Z–A" },
              { value: "category-asc", label: "Category A–Z" }
            ]}
          />
        </AdminToolbar>

        {error ? (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700"
          >
            {error}
          </div>
        ) : null}

        <div className="mt-4">
          {loading ? (
            <div className="space-y-3" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="flex items-center gap-3 rounded-lg border border-admin-line p-3">
                  <div className="admin-skeleton h-10 w-10 rounded-lg" />
                  <div className="flex-1">
                    <div className="admin-skeleton h-3 w-1/3" />
                    <div className="admin-skeleton mt-2 h-3 w-1/4" />
                  </div>
                  <div className="admin-skeleton h-8 w-20" />
                </div>
              ))}
            </div>
          ) : pagedProducts.length === 0 ? (
            <AdminEmptyState
              icon={PackageSearch}
              title={products.length ? "No products match these filters" : "No products yet"}
              description={
                products.length
                  ? "Try a different search term, category or sort order."
                  : "Add your first product to start building the catalogue."
              }
              action={
                products.length ? (
                  <button
                    type="button"
                    onClick={() => {
                      setProductQuery("");
                      setProductCategory?.("all");
                    }}
                    className="text-xs font-semibold text-admin-blue"
                  >
                    Clear filters
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onAddProduct}
                    className="text-xs font-semibold text-admin-blue"
                  >
                    Add product
                  </button>
                )
              }
            />
          ) : (
            <>
              <div className="admin-scroll hidden overflow-x-auto md:block">
                <table className="admin-table">
                  <caption className="sr-only">
                    Product catalogue. Use edit to update a product or delete to remove it.
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Product</th>
                      <th scope="col">Category</th>
                      <th scope="col">Client price</th>
                      <th scope="col">Updated</th>
                      <th scope="col" className="text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagedProducts.map((product) => (
                      <tr key={product.id}>
                        <td>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-admin-ink">{product.name}</p>
                            <p className="mt-0.5 truncate text-xs text-slate-500">
                              /{product.slug || "no-slug"}
                            </p>
                          </div>
                        </td>
                        <td>
                          <AdminStatusBadge
                            status={product.category || "Uncategorized"}
                            label={product.category || "Uncategorized"}
                            tone="sky"
                          />
                        </td>
                        <td className="whitespace-nowrap font-medium text-slate-700">
                          {formatPrice(product.clientPrice)}
                        </td>
                        <td className="whitespace-nowrap text-xs text-slate-500">
                          {formatDate(product.updated_at || product.created_at)}
                        </td>
                        <td>
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => handleEditProduct(product)}
                              className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs font-semibold text-admin-blue transition-colors hover:bg-admin-blue-soft"
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => confirmDelete(product)}
                              className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <ul className="space-y-3 md:hidden">
                {pagedProducts.map((product) => (
                  <li key={product.id} className="rounded-xl border border-admin-line p-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-admin-ink">{product.name}</p>
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          /{product.slug || "no-slug"}
                        </p>
                      </div>
                      <AdminStatusBadge
                        status={product.category || "Uncategorized"}
                        label={product.category || "Uncategorized"}
                        tone="sky"
                        dot={false}
                      />
                    </div>
                    <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <dt className="text-slate-500">Client price</dt>
                        <dd className="mt-0.5 font-medium text-slate-700">
                          {formatPrice(product.clientPrice)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-slate-500">Updated</dt>
                        <dd className="mt-0.5 font-medium text-slate-700">
                          {formatDate(product.updated_at || product.created_at)}
                        </dd>
                      </div>
                    </dl>
                    <div className="mt-3 flex gap-2 border-t border-admin-line/70 pt-3">
                      <button
                        type="button"
                        onClick={() => handleEditProduct(product)}
                        className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1 rounded-lg border border-admin-line text-xs font-semibold text-admin-blue transition-colors hover:bg-admin-blue-soft"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => confirmDelete(product)}
                        className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1 rounded-lg border border-admin-line text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <AdminPagination
          page={productPage}
          totalPages={totalProductPages}
          onChange={setProductPage}
          totalItems={filteredCount}
          pageSize={productsPerPage}
        />
      </AdminPanel>
    </div>
  );
}
