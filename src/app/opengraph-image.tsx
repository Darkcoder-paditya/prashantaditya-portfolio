import { ImageResponse } from "next/og";
import { profile } from "@/lib/content";
import { coils, core, glow, scale, teeth } from "@/lib/reactor";

export const alt = "Prashant Aditya, software engineer building backend systems and generative AI";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800">${glow}${scale}${teeth}${coils}${core}</svg>`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", background: "linear-gradient(120deg, #01060d 40%, #06264a)", color: "#eafaff" }}>
        <div style={{ display: "flex", flexDirection: "column", paddingLeft: 72, width: 660 }}>
          <div style={{ fontSize: 84, lineHeight: 1.05 }}>{profile.name}</div>
          <div style={{ fontSize: 34, lineHeight: 1.35, marginTop: 28, color: "#9fd8f7" }}>{profile.role}</div>
          <div style={{ fontSize: 28, marginTop: 40, color: "#5fd6ff" }}>RAG platform: 12x faster, 94.4% accurate</div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt="" width={590} height={590} style={{ position: "absolute", right: -45, top: 20 }} src={`data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`} />
      </div>
    ),
    size,
  );
}
