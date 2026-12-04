import React from "react";

export default function SectionHeader({ eyebrow, title, subtitle, align = "center", className = "" }) {
  const alignment = align === "left" ? "text-left items-start" : "text-center items-center";
  return (
    <div className={`mb-10 flex flex-col ${alignment} ${className}`.trim()}>
      {eyebrow ? <p className="eyebrow mb-3">{eyebrow}</p> : null}
      <h2 className="section-heading">{title}</h2>
      {subtitle ? <p className="section-subtitle">{subtitle}</p> : null}
    </div>
  );
}
