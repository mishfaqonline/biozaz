"use client";

import React from "react";
import { Search } from "lucide-react";

export function AdminSearch({ value, onChange, placeholder, label = "Search", className = "" }) {
  return (
    <div className={`relative min-w-0 flex-1 ${className}`.trim()}>
      <label className="sr-only" htmlFor={`admin-search-${label.replace(/\s+/g, "-").toLowerCase()}`}>
        {label}
      </label>
      <Search
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
        aria-hidden="true"
      />
      <input
        id={`admin-search-${label.replace(/\s+/g, "-").toLowerCase()}`}
        type="search"
        className="admin-input pl-9"
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}

export function AdminFilter({ value, onChange, options, label }) {
  return (
    <div className="w-full sm:w-auto">
      <label className="sr-only" htmlFor={`admin-filter-${label.replace(/\s+/g, "-").toLowerCase()}`}>
        {label}
      </label>
      <select
        id={`admin-filter-${label.replace(/\s+/g, "-").toLowerCase()}`}
        className="admin-select sm:min-w-[150px]"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function AdminToolbar({ children, resultLabel, className = "" }) {
  return (
    <div className={`space-y-3 ${className}`.trim()}>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">{children}</div>
      {resultLabel ? <p className="text-xs font-medium text-slate-500">{resultLabel}</p> : null}
    </div>
  );
}
