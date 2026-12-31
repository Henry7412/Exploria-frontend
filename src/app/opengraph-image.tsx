import { ImageResponse } from "next/og";

export const alt = "ExplorIA — Guía Turístico Inteligente de Lima";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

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
          padding: "64px 72px",
          background: "linear-gradient(135deg, #151415 0%, #241914 60%, #3a1f14 100%)",
          color: "#FFFFFF",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              width: "48px",
              height: "48px",
              borderRadius: "14px",
              background: "#FE6E3C",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "26px",
              fontWeight: 800,
              color: "#FFFFFF",
            }}
          >
            E
          </div>
          <div style={{ display: "flex", fontSize: "34px", fontWeight: 800 }}>
            <span>Explor</span>
            <span style={{ color: "#FE6E3C" }}>IA</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "960px" }}>
          <div
            style={{
              fontSize: "62px",
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: "-0.02em",
            }}
          >
            Descubre Lima con tu guía turístico inteligente
          </div>
          <div
            style={{
              fontSize: "26px",
              color: "rgba(255,255,255,0.78)",
              lineHeight: 1.4,
            }}
          >
            Rutas a medida, destinos icónicos, gastronomía limeña y asistente IA por texto, voz o
            fotos.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid rgba(255,255,255,0.16)",
            paddingTop: "24px",
            fontSize: "20px",
            color: "rgba(255,255,255,0.7)",
          }}
        >
          <span>Lima, Perú · ES / EN / PT / FR</span>
          <span style={{ color: "#FE6E3C", fontWeight: 700 }}>exploria.pe</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
