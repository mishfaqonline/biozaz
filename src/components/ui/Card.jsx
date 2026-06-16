import React from "react";

export default function Card({ children, className = "", as: Tag = "div" }) {
  return <Tag className={`card ${className}`.trim()}>{children}</Tag>;
}
