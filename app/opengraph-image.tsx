import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const alt = `${site.name} - Premium Luxury Villas in Tambaram, Chennai`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OGImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "flex-start",
          padding: "80px",
          backgroundColor: "#001a4c",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "24px" }}>
          <div
            style={{
              width: "12px",
              height: "60px",
              backgroundColor: "#62b132",
              borderRadius: "2px",
            }}
          />
          <span style={{ color: "#62b132", fontSize: "20px", fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase" }}>
            Premium Luxury Villas
          </span>
        </div>
        <h1
          style={{
            color: "#ffffff",
            fontSize: "64px",
            fontWeight: 700,
            lineHeight: 1.1,
            margin: 0,
          }}
        >
          Shadhil Builders
          <br />
          & Constructions
        </h1>
        <p
          style={{
            color: "#a0aec0",
            fontSize: "28px",
            marginTop: "24px",
            lineHeight: 1.4,
          }}
        >
          3 to 5 BHK Villas in Mudichur, Tambaram, Chennai
        </p>
        <div style={{ display: "flex", gap: "32px", marginTop: "40px" }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ color: "#62b132", fontSize: "36px", fontWeight: 700 }}>₹6,499</span>
            <span style={{ color: "#a0aec0", fontSize: "16px" }}>per sq. ft.</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ color: "#62b132", fontSize: "36px", fontWeight: 700 }}>114</span>
            <span style={{ color: "#a0aec0", fontSize: "16px" }}>luxury villas</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ color: "#62b132", fontSize: "36px", fontWeight: 700 }}>CMDA</span>
            <span style={{ color: "#a0aec0", fontSize: "16px" }}>approved</span>
          </div>
        </div>
      </div>
    ),
    size
  );
}