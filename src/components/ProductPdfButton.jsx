"use client";

import React from "react";
import { jsPDF } from "jspdf";
import logo from "../assets/images/logotm3.png";
import { siteUrl } from "../lib/site";

const ProductPdfButton = ({ product }) => {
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
    } catch (e) {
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

  const resolveUrl = (url) => {
    if (!url) return "";
    if (url.startsWith("http://") || url.startsWith("https://")) return url;
    const origin = typeof window !== "undefined" ? window.location.origin : siteUrl;
    if (url.startsWith("/")) return `${origin}${url}`;
    return `${origin}/${url}`;
  };

  const getImageType = (dataUrl) => {
    if (!dataUrl) return "JPEG";
    if (dataUrl.startsWith("data:image/png")) return "PNG";
    if (dataUrl.startsWith("data:image/webp")) return "WEBP";
    return "JPEG";
  };

  const handleDownload = async () => {
    if (!product) return;
    const doc = new jsPDF();

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const marginX = 14;
    const bottomMargin = 18;
    const contentTop = 44;
    const lineHeight = 4.4;

    const drawHeader = () => {
      doc.setFillColor(...deepBlue);
      doc.rect(0, 0, pageWidth, 26, "F");
      doc.setFillColor(...sky);
      doc.rect(0, 26, pageWidth, 2.5, "F");

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(14.5);
      doc.text("BIOZAZ Product Sheet", marginX, 16);
      doc.setFontSize(9);
      doc.text("Medical Imaging | PACS | Ultrasound | Healthcare IT", marginX, 22);
    };

    const drawFooter = () => {
      const footerY = pageHeight - 18;
      doc.setDrawColor(200, 210, 225);
      doc.line(marginX, footerY - 6, pageWidth - marginX, footerY - 6);
      doc.setFontSize(8);
      doc.setTextColor(90, 105, 125);
      doc.text("Biozaz | info@biozaz.com | +92 336 4446339", marginX, footerY);
      doc.text(
        "G2, 13A, Sindhi Muslim Cooperative Housing Society Block A, SMCHS, Karachi 75400",
        marginX,
        footerY + 5
      );
    };

    const ensureSpace = (y, needed) => {
      if (y + needed < pageHeight - bottomMargin) return y;
      return null;
    };

    // Color palette
    const deepBlue = [10, 38, 92];
    const teal = [14, 165, 164];
    const sky = [56, 189, 248];
    const slate = [60, 75, 95];

    // Header band
    drawHeader();

    // Watermark (multi)
    doc.setFont("helvetica", "bold");
    doc.setFontSize(26);
    doc.setTextColor(236, 240, 247);
    const wmText = "BIOZAZ";
    const wmSpacingX = 90;
    const wmSpacingY = 70;
    for (let x = 10; x < pageWidth + wmSpacingX; x += wmSpacingX) {
      for (let y = 40; y < pageHeight; y += wmSpacingY) {
        doc.text(wmText, x, y, { angle: 30 });
      }
    }

    let cursorY = contentTop;

    // Hero card
    doc.setFillColor(247, 249, 252);
    doc.roundedRect(12, cursorY, pageWidth - 24, 64, 5, 5, "F");
    doc.setDrawColor(224, 232, 240);
    doc.roundedRect(12, cursorY, pageWidth - 24, 64, 5, 5, "S");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(17.5);
    doc.setTextColor(...deepBlue);
    const titleLines = doc.splitTextToSize(product.name, 110);
    doc.text(titleLines, 18, cursorY + 16);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(...slate);
    doc.text(`${product.category}`, 18, cursorY + 28);

    const shortSpecs = product.shortSpecs || product.short_specs || [];
    if (shortSpecs.length) {
      const shortList = shortSpecs.map((item) => `• ${item}`);
      const shortLines = doc.splitTextToSize(shortList.join("\n"), 110);
      doc.setFontSize(9.2);
      doc.text(shortLines, 18, cursorY + 40);
    }

    const productUrl = resolveUrl(`/products/${product.slug || `product-${product.id}`}`);

    // Product image
    const rawImage = product.images?.[0]?.src || product.images?.[0];
    const imageUrl = resolveUrl(rawImage);
    const imageDataUrl =
      imageUrl ? await loadImageAsDataUrl(imageUrl) || await loadImageViaCanvas(imageUrl) : null;
    if (imageDataUrl) {
      doc.setFillColor(255, 255, 255);
      doc.roundedRect(pageWidth - 86, cursorY + 6, 68, 52, 3, 3, "F");
      const imgType = getImageType(imageDataUrl);
      doc.addImage(imageDataUrl, imgType, pageWidth - 84, cursorY + 8, 64, 48);
    } else {
      doc.setFontSize(8);
      doc.setTextColor(120, 130, 145);
      doc.text("Image unavailable", pageWidth - 78, cursorY + 38);
    }

    const bodyStartY = cursorY + 72;
    const colGap = 10;
    const colWidth = (pageWidth - marginX * 2 - colGap) / 2;
    let leftY = bodyStartY;
    let rightY = bodyStartY;

    const addSectionToColumn = (title, content) => {
      if (!content || (Array.isArray(content) && content.length === 0)) return false;
      const targetLeft = leftY <= rightY;
      const x = targetLeft ? marginX : marginX + colWidth + colGap;
      let y = targetLeft ? leftY : rightY;

      const nextY = ensureSpace(y + 6, 10);
      if (nextY === null) return false;
      y = nextY;

      doc.setFillColor(240, 245, 251);
      doc.roundedRect(x - 1, y - 4, colWidth, 8.5, 3, 3, "F");
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10.2);
      doc.setTextColor(...deepBlue);
      doc.text(title, x + 2, y + 1);
      y += 7.5;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.3);
      doc.setTextColor(...slate);

      const text =
        Array.isArray(content)
          ? content.map((line) => (line.startsWith("•") ? line : `• ${line}`)).join("\n")
          : content;

      const lines = doc.splitTextToSize(text, colWidth);
      for (let i = 0; i < lines.length; i += 1) {
        const space = ensureSpace(y, lineHeight);
        if (space === null) break;
        y = space;
        doc.text(lines[i], x, y);
        y += lineHeight;
      }

      if (targetLeft) leftY = y + 2;
      else rightY = y + 2;
      return true;
    };

    const overview =
      product.metaDescription || product.fullDetails || product.full_details || "";
    if (overview) {
      addSectionToColumn("Overview", overview);
    }

    if (shortSpecs?.length) {
      addSectionToColumn("Highlights", shortSpecs);
    }

    if (product.features?.length) {
      addSectionToColumn("Key Features", product.features);
    }

    if (product.specs && Object.keys(product.specs).length) {
      const specsLines = Object.entries(product.specs).map(
        ([key, value]) => `${key}: ${value}`
      );
      addSectionToColumn("Technical Specs", specsLines);
    }

    const detailsText = product.fullDetails || product.full_details || "";
    if (detailsText) {
      addSectionToColumn("Full Details", detailsText);
    }
    // QR code (between name and image)
    try {
      const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent(
        productUrl
      )}`;
      const qrDataUrl =
        (await loadImageAsDataUrl(qrUrl)) || (await loadImageViaCanvas(qrUrl));
      if (qrDataUrl) {
        const qrType = getImageType(qrDataUrl);
        const qrSize = 18;
        const qrX = pageWidth - 86 - 10 - qrSize;
        const qrY = cursorY + 10;
        doc.addImage(qrDataUrl, qrType, qrX, qrY, qrSize, qrSize);
      }
    } catch {}

    // Logo centered in footer
    const logoUrl = resolveUrl(logo?.src || logo);
    const logoDataUrl =
      logoUrl ? await loadImageAsDataUrl(logoUrl) || await loadImageViaCanvas(logoUrl) : null;
    if (logoDataUrl) {
      const logoType = getImageType(logoDataUrl);
      const logoWidth = 28;
      const logoHeight = 16;
      const logoX = pageWidth / 2 - logoWidth / 2;
      const logoY = pageHeight - bottomMargin + 2;
      doc.addImage(logoDataUrl, logoType, logoX, logoY, logoWidth, logoHeight);
    }

    // Logo in header top-right
    if (logoDataUrl) {
      const logoType = getImageType(logoDataUrl);
      doc.addImage(logoDataUrl, logoType, pageWidth - 40, 4, 28, 18);
    }

    // Replace footer-right URL with text behind QR
    doc.setFontSize(7);
    doc.setTextColor(150, 160, 175);
    doc.text("biozaz.com", pageWidth - marginX - 1, pageHeight - 16, { align: "right" });

    drawFooter();

    const filename = `${product.slug || `product-${product.id}`}-biozaz.pdf`;
    doc.save(filename);
  };

  return (
    <button
      onClick={handleDownload}
      className="mt-3 inline-flex items-center justify-center bg-gradient-to-r from-teal-600 to-sky-600 hover:from-teal-700 hover:to-sky-700 text-white px-6 py-3 rounded-xl font-semibold shadow-sm transition"
    >
      Download Product PDF
    </button>
  );
};

export default ProductPdfButton;
