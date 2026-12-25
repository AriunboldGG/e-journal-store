import { ImageResponse } from "next/og";

export const alt = "Цахим дэвтэр — хувцас, гутал, цүнх";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

async function loadFont(text: string): Promise<ArrayBuffer | null> {
  try {
    const css = await (
      await fetch(`https://fonts.googleapis.com/css2?family=Geologica:wght@500&text=${encodeURIComponent(text)}`)
    ).text();
    const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
    return url ? await (await fetch(url)).arrayBuffer() : null;
  } catch {
    return null;
  }
}

export default async function OpengraphImage() {
  const line1 = "Гэр бүлийн хувцас, гутал";
  const line2 = "нэг дороос";
  const brand = "Цахим дэвтэр";
  const font = await loadFont(line1 + line2 + brand);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#050807",
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
          color: "#F4F7F5",
          fontFamily: font ? "Geologica" : "sans-serif",
        }}
      >
        <div style={{ fontSize: 34, display: "flex" }}>
          {brand}
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 76, lineHeight: 1.05, letterSpacing: -2 }}>
          <span>{line1}</span>
          <span style={{ color: "#8BE04E" }}>{line2}</span>
          <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 28 }}>
            <div style={{ width: 96, height: 3, background: "#D9483B" }} />
            <div style={{ width: 96, height: 3, background: "#D9483B" }} />
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: font ? [{ name: "Geologica", data: font, weight: 500, style: "normal" }] : [] },
  );
}
