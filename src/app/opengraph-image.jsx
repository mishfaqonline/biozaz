import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Biozaz medical equipment and healthcare IT";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0f172a",
          color: "#f8fafc",
          padding: 80,
          fontFamily: "sans-serif"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 72,
              height: 72,
              borderRadius: 18,
              background: "#0ea5e9",
              color: "white",
              fontSize: 38,
              fontWeight: 700
            }}
          >
            B
          </div>
          <div style={{ display: "flex", fontSize: 34, fontWeight: 700, letterSpacing: 2 }}>
            BIOZAZ
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", fontSize: 68, fontWeight: 700, lineHeight: 1.05 }}>
            Medical Equipment &amp; Healthcare IT
          </div>
          <div style={{ display: "flex", fontSize: 32, color: "#bae6fd" }}>
            Ultrasound · PACS · DICOM workflows
          </div>
        </div>

        <div style={{ display: "flex", fontSize: 24, color: "#94a3b8" }}>www.biozaz.com</div>
      </div>
    ),
    size
  );
}
