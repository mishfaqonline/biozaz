import React from "react";

const styles = {
  primary: "btn-primary",
  secondary: "btn-secondary",
  ghost: "btn-ghost"
};

export default function Button({
  children,
  className = "",
  variant = "primary",
  as: Tag = "button",
  type,
  ...props
}) {
  const base = styles[variant] || styles.primary;
  // Preserve native button behavior. Defaulting to "button" breaks form submits.
  const resolvedType = Tag === "button" ? type : undefined;
  return (
    <Tag className={`${base} ${className}`.trim()} {...(resolvedType ? { type: resolvedType } : {})} {...props}>
      {children}
    </Tag>
  );
}
