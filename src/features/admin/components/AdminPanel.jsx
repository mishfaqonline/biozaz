import React from "react";

export default function AdminPanel({
  title,
  description,
  actions,
  children,
  className = "",
  bodyClassName = ""
}) {
  return (
    <section className={`admin-card overflow-hidden ${className}`.trim()}>
      {title || actions ? (
        <div className="flex flex-col gap-3 border-b border-admin-line/80 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-admin-ink">{title}</h2>
            {description ? (
              <p className="mt-0.5 text-xs leading-5 text-admin-muted">{description}</p>
            ) : null}
          </div>
          {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
        </div>
      ) : null}
      <div className={bodyClassName || "p-4 sm:p-5"}>{children}</div>
    </section>
  );
}
