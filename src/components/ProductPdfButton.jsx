"use client";

import React, { useState } from "react";
import { siteUrl } from "../lib/site";
import logo from "../assets/images/biozaz-logo.png";

const ProductPdfButton = ({ product }) => {
  const [busy, setBusy] = useState(false);

  const resolveUrl = (url) => {
    if (!url) return "";
    if (url.startsWith("http://") || url.startsWith("https://")) return url;
    const origin = typeof window !== "undefined" ? window.location.origin : siteUrl;
    if (url.startsWith("/")) return `${origin}${url}`;
    return `${origin}/${url}`;
  };

  const loadImageAsDataUrl = async (url) => {
    try {
      const res = await fetch(url);
      if (!res.ok) return null;
      const blob = await res.blob();
      return await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(blob);
      });
    } catch {
      return null;
    }
  };

  const loadImageViaCanvas = (url) =>
    new Promise((resolve) => {
      try {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
          const canvas = document.createElement("canvas");
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0);
          resolve(canvas.toDataURL("image/jpeg", 0.9));
        };
        img.onerror = () => resolve(null);
        img.src = url;
      } catch {
        resolve(null);
      }
    });

  const getImageType = (dataUrl) => {
    if (!dataUrl) return "JPEG";
    if (dataUrl.startsWith("data:image/png")) return "PNG";
    if (dataUrl.startsWith("data:image/webp")) return "WEBP";
    return "JPEG";
  };

  const handleDownload = async () => {
    if (!product || busy) return;
    setBusy(true);
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const marginX = 14;
      const bottomMargin = 18;
      const deepBlue = [16, 42, 67];
      const slate = [60, 75, 95];
      const sky = [8, 127, 140];

      const drawHeader = () => {
        doc.setFillColor(...deepBlue);
        doc.rect(0, 0, pageWidth, 26, "F");
        doc.setFillColor(...sky);
        doc.rect(0, 26, pageWidth, 2.5, "F");
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(14.5);
        doc.text("BIOZAZ Product Sheet", marginX, 16);
        doc.setFontSize(9);
        doc.text("Medical Equipment | Ultrasound | Healthcare IT", marginX, 22);
      };
      const drawFooter = () => {
        const footerY = pageHeight - 18;
        doc.setDrawColor(200, 210, 225);
        doc.line(marginX, footerY - 6, pageWidth - marginX, footerY - 6);
        doc.setFontSize(8);
        doc.setTextColor(90, 105, 125);
        doc.text("Biozaz | info@biozaz.com | +92 336 4446339", marginX, footerY);
        doc.text("G2 13A-A, SMCHS, Karachi 75400, Pakistan", marginX, footerY + 5);
        doc.text("biozaz.com", pageWidth - marginX, footerY, { align: "right" });
      };

      drawHeader();
      // Logo in header
      try {
        const logoUrl = resolveUrl(logo?.src || logo);
        const logoData = logoUrl ? (await loadImageAsDataUrl(logoUrl)) || (await loadImageViaCanvas(logoUrl)) : null;
        if (logoData) {
          const logoType = getImageType(logoData);
          doc.addImage(logoData, logoType, pageWidth - 42, 4, 28, 18);
        }
      } catch {}
      let y = 42;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(18);
      doc.setTextColor(...deepBlue);
      const titleLines = doc.splitTextToSize(product.name || "Product", 120);
      doc.text(titleLines, marginX, y);
      y += titleLines.length * 7 + 2;
      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.setTextColor(...slate);
      if (product.category) {
        doc.text(`Category: ${product.category}`, marginX, y);
        y += 6;
      }

      const rawImage = product.images?.[0]?.src || product.images?.[0];
      const imageUrl = resolveUrl(rawImage);
      const imageDataUrl = imageUrl ? (await loadImageAsDataUrl(imageUrl)) || (await loadImageViaCanvas(imageUrl)) : null;
      if (imageDataUrl) {
        const imgType = getImageType(imageDataUrl);
        doc.setFillColor(255, 255, 255);
        doc.roundedRect(pageWidth - 82, 34, 68, 52, 2, 2, "F");
        doc.addImage(imageDataUrl, imgType, pageWidth - 80, 36, 64, 48);
      }

      const addSection = (title, content) => {
        if (!content || (Array.isArray(content) && !content.length)) return;
        if (y > pageHeight - 36) {
          drawFooter();
          doc.addPage();
          drawHeader();
          y = 42;
        }
        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        doc.setTextColor(...deepBlue);
        doc.text(title, marginX, y);
        y += 6;
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9.5);
        doc.setTextColor(...slate);
        const lines = Array.isArray(content) ? content.flatMap((item) => doc.splitTextToSize(`- ${item}`, pageWidth - marginX * 2)) : doc.splitTextToSize(String(content), pageWidth - marginX * 2);
        for (const line of lines) {
          if (y > pageHeight - 24) {
            drawFooter();
            doc.addPage();
            drawHeader();
            y = 42;
            doc.setFont("helvetica", "normal");
            doc.setFontSize(9.5);
            doc.setTextColor(...slate);
          }
          doc.text(line, marginX, y);
          y += 4.8;
        }
        y += 2;
      };

      const overview = product.metaDescription || product.fullDetails || product.full_details || "";
      addSection("Overview", overview);
      const shortSpecs = product.shortSpecs || product.short_specs || [];
      addSection("Highlights", shortSpecs);
      addSection("Key Features", product.features || []);
      if (product.specs && Object.keys(product.specs).length) {
        addSection("Technical Specifications", Object.entries(product.specs).map(([k, v]) => `${k}: ${v}`));
      }
      addSection("Full Details", product.fullDetails || product.full_details || "");
      drawFooter();
      doc.save(`${product.slug || `product-${product.id}`}-biozaz.pdf`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleDownload}
      disabled={busy}
      className="inline-flex items-center justify-center rounded-md border border-line bg-white px-5 py-3 text-sm font-semibold text-ink transition-colors hover:bg-brand-mist disabled:opacity-60"
    >
      {busy ? "Preparing PDF..." : "Download product PDF"}
    </button>
  );
};

export default ProductPdfButton;
