"use client";

import React, { useEffect, useId, useRef } from "react";
import Button from "./Button";

export default function OverlayPanel({
  title,
  onClose,
  sidebar,
  actions,
  children
}) {
  const titleId = useId();
  const panelRef = useRef(null);

  useEffect(() => {
    const previous = document.activeElement;
    const panel = panelRef.current;
    const getFocusable = () => panel?.querySelectorAll('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])') || [];
    const focusables = getFocusable();
    (focusables[0] || panel)?.focus();
    const onKeyDown = (event) => {
      if (event.key === "Escape") { onClose?.(); return; }
      if (event.key !== "Tab") return;
      const nodes = Array.from(getFocusable()).filter((el) => !el.hasAttribute('disabled'));
      if (nodes.length === 0) { event.preventDefault(); panel?.focus(); return; }
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.classList.add("no-scroll");
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.classList.remove("no-scroll");
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 bg-ink/45" role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <div ref={panelRef} tabIndex={-1} className="h-full w-full overflow-auto bg-canvas outline-none">
        <div className="container-page flex flex-col gap-6 py-24 lg:flex-row lg:py-28">
          {sidebar ? <div className="lg:w-72 lg:shrink-0">{sidebar}</div> : null}
          <div className="min-w-0 flex-1">
            <div className="mb-6 flex flex-col gap-4 border-b border-line pb-5 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="eyebrow mb-2">Admin workspace</p>
                <h2 id={titleId} className="text-2xl font-semibold text-ink sm:text-3xl">
                  {title}
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {actions}
                <Button variant="secondary" onClick={onClose}>
                  Back to dashboard
                </Button>
              </div>
            </div>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
