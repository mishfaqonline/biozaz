import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Biozaz medical equipment and healthcare technology";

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
          background: "linear-gradient(135deg, #102A43 0%, #163A5F 55%, #087F8C 100%)",
          color: "#F8FAFC",
          padding: 72,
          fontFamily: "sans-serif"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ display: "flex", width: 72, height: 72, borderRadius: 18, background: "#FFFFFF", color: "#087F8C", alignItems: "center", justifyContent: "center", fontSize: 40, fontWeight: 800 }}>B</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 42, fontWeight: 800, letterSpacing: 1 }}>BIOZAZ</div>
            <div style={{ display: "flex", fontSize: 20, color: "#D7EEF3" }}>Medical equipment & healthcare technology</div>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 920 }}>
          <div style={{ display: "flex", fontSize: 62, fontWeight: 700, lineHeight: 1.08 }}>
            Trusted medical technology for modern care teams
          </div>
          <div style={{ display: "flex", fontSize: 30, color: "#D7EEF3" }}>
            Ultrasound systems • Healthcare IT • Diagnostic solutions
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 24, color: "#E6F4F7" }}>
          <div style={{ display: "flex" }}>www.biozaz.com</div>
          <div style={{ display: "flex", padding: "10px 18px", borderRadius: 999, background: "rgba(255,255,255,0.14)", border: "1px solid rgba(255,255,255,0.2)" }}>Request a quote</div>
        </div>
      </div>
    ),
    size
  );
}
