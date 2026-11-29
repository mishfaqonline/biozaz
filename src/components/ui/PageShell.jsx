import React from "react";

export default function PageShell({ children, className = "" }) {
  return (
    <section className={`page-enter min-h-screen bg-gradient-to-b from-sky-50 via-white to-teal-50 pt-24 px-4 ${className}`}>
      <div className="max-w-6xl mx-auto">{children}</div>
    </section>
  );
}
