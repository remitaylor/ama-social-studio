import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

/** Link-preview image (Open Graph / Twitter) used when the app link is shared in Teams, Slack, iMessage, etc. */
export const alt = "AMA Social Studio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const logo = await readFile(path.join(process.cwd(), "public/brand/ama-logo.png"));
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "72px 80px", background: "linear-gradient(135deg, #F8F9FC 0%, #EEE9FC 100%)", color: "#202438", position: "relative" }}>
        <div style={{ position: "absolute", right: -140, top: -160, width: 560, height: 560, borderRadius: 9999, background: "rgba(120,100,216,0.12)", display: "flex" }} />
        <div style={{ position: "absolute", right: 120, bottom: -220, width: 420, height: 420, borderRadius: 9999, background: "rgba(44,166,210,0.12)", display: "flex" }} />
        <div style={{ display: "flex", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", background: "white", borderRadius: 24, padding: "22px 30px", boxShadow: "0 12px 30px rgba(32,36,56,0.10)" }}>
            <img src={logoSrc} width={196} height={100} alt="" />
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 88, fontWeight: 800, letterSpacing: -3, lineHeight: 1 }}>AMA Social Studio</div>
          <div style={{ marginTop: 24, fontSize: 34, color: "#5B6078", maxWidth: 900, lineHeight: 1.3 }}>
            Plan, create and review social content across every AMA brand.
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", fontSize: 24, color: "#5B6078" }}>
          <span style={{ fontWeight: 700, color: "#7864D8" }}>American Medical Administrators</span>
          <span style={{ margin: "0 14px" }}>·</span>
          <span>Internal prototype</span>
        </div>
      </div>
    ),
    size,
  );
}
