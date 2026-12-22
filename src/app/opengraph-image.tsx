import { ImageResponse } from "next/og";

export const alt = "Uncensored Labs — Open model chat";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function EyeMark() {
  return (
    <svg width="100" height="100" viewBox="0 0 220 220"><path fill="#ff792e" fillRule="evenodd" d="M39 93Q72 64 110 46Q148 64 180 93H165Q137 73 110 65Q83 73 55 93Z M37 128H54Q80 150 110 158Q140 149 166 128H183Q152 156 110 177Q68 156 37 128Z M9 95H78L64 108L82 119L74 121L82 134L71 126H9Z M211 95H142L152 107L137 119L146 121L137 135L150 126H211Z M80 112A29.5 30 0 1 1 139 111L132 118L137 122A29.5 30 0 0 1 82 122L86 120Z M124 111A14.7 14.7 0 1 0 94.6 111A14.7 14.7 0 1 0 124 111Z"/></svg>
  );
}

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        alignItems: "stretch",
        background: "#060607",
        color: "#ffffff",
        display: "flex",
        flexDirection: "column",
        fontFamily: "Arial, sans-serif",
        height: "100%",
        justifyContent: "space-between",
        overflow: "hidden",
        padding: "58px 68px",
        position: "relative",
        width: "100%",
      }}
    >
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 70% 45%, rgba(199,97,41,.30), transparent 38%), linear-gradient(rgba(230,159,104,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(230,159,104,.08) 1px, transparent 1px)", backgroundSize: "auto, 52px 52px, 52px 52px" }} />
      <div style={{ alignItems: "center", display: "flex", gap: 18 }}>
        <EyeMark />
        <div style={{ display: "flex", fontSize: 48, fontWeight: 700, letterSpacing: "-2.8px" }}>
          Uncensored<span style={{ color: "#ff8a45" }}>&nbsp;Labs</span>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 24, maxWidth: 920 }}>
        <div style={{ color: "#ff8a45", display: "flex", fontSize: 19, letterSpacing: "4px", textTransform: "uppercase" }}>Open model chat</div>
        <div style={{ display: "flex", fontSize: 76, fontWeight: 700, letterSpacing: "-4px", lineHeight: 1.02 }}>Uncensored AI. Ask anything.</div>
      </div>
      <div style={{ color: "#bca99b", display: "flex", fontSize: 20, justifyContent: "space-between" }}>
        <span>No signup or API key required</span>
        <span>uncensoredlabs.work</span>
      </div>
    </div>,
    size,
  );
}

