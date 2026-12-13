"use client";

import React from "react";
import Card from "./ui/Card";

const ProductQrCode = ({ url, name = "Product" }) => {
  if (!url) return null;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(
    url
  )}`;

  return (
    <Card className="mt-6 flex items-center gap-4 p-4">
      {/* eslint-disable-next-line @next/next/no-img-element -- external QR API image (fixed size); next/image would require remotePatterns/layout changes */}
      <img src={qrUrl} alt={`QR code linking to the ${name} product page`} className="w-20 h-20" width="80" height="80" loading="lazy" />
      <div>
        <p className="text-sm text-slate-600">Scan for product page</p>
        <p className="text-xs text-slate-500 break-all">{url}</p>
      </div>
    </Card>
  );
};

export default ProductQrCode;
