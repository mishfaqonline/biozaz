import React from "react";

const styles = {
  primary: "btn-primary",
  secondary: "btn-secondary",
  ghost: "text-sky-700 hover:text-sky-800"
};

export default function Button({
  children,
  className = "",
  variant = "primary",
  as: Tag = "button",
  ...props
}) {
  const base = styles[variant] || styles.primary;
  return (
    <Tag className={`${base} ${className}`.trim()} {...props}>
      {children}
    </Tag>
  );
}
