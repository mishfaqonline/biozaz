import React from "react";

export default function PageShell({ children, className = "", as: Tag = "main", id = "main-content" }) {
  return (
    <Tag id={id} className={`page-enter page-shell pt-28 pb-16 sm:pt-32 sm:pb-20 ${className}`.trim()}>
      <div className="container-page">{children}</div>
    </Tag>
  );
}
