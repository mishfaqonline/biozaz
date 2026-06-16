import React from "react";

export default function SectionHeader({ title, subtitle, align = "center" }) {
  const alignment = align === "left" ? "text-left" : "text-center";
  return (
    <div className={`${alignment} mb-12`}>
      <h2 className="section-heading">{title}</h2>
      {subtitle ? <p className="section-subtitle">{subtitle}</p> : null}
    </div>
  );
}
