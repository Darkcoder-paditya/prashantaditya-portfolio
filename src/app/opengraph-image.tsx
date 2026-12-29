import { ImageResponse } from "next/og";
import { profile } from "@/lib/profile";
import { beds, glow, scale, segment, teeth } from "@/lib/reactor";

export const alt = `${profile.name}, software engineer. ${profile.headline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The outer ring loses five requests, the inner ring loses none: the demo on the page, as a picture.
const segments = Array.from({ length: 12 }, (_, n) => {
  const down = n >= 3 && n < 8;
  return `<path d="${segment("plain", n, down)}" fill="${down ? "#ff6b5e" : "#a6ecff"}"/><path d="${segment("guarded", n)}" fill="${down ? "#1f7fee" : "#a6ecff"}"/>`;
}).join("");

export default function OpenGraphImage() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800">${glow}${scale}${beds}${teeth}${segments}</svg>`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", background: "linear-gradient(120deg, #01060d 40%, #06264a)", color: "#eafaff" }}>
        <div style={{ display: "flex", flexDirection: "column", paddingLeft: 72, width: 660 }}>
          <div style={{ fontSize: 76, lineHeight: 1.05 }}>{profile.name}</div>
          <div style={{ fontSize: 36, lineHeight: 1.35, marginTop: 28, color: "#9fd8f7" }}>{profile.headline}</div>
          <div style={{ fontSize: 28, marginTop: 36, color: "#5fd6ff" }}>Software engineer (SDE) at GSPANN</div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img alt="" width={570} height={570} style={{ position: "absolute", right: -45, top: 30 }} src={`data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`} />
      </div>
    ),
    size,
  );
}
