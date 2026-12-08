import { ImageResponse } from "next/og";
import { MARK_PATHS } from "@/components/brand/paths";

export const alt = "Golicit: where ideas take shape and innovation comes alive";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, background: "#03041a", color: "#fff" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <svg width="82" height="84" viewBox="0 0 264 271">
            {MARK_PATHS.map((d) => (
              <path key={d.slice(0, 20)} d={d} fill="#5b8cff" />
            ))}
          </svg>
          <div style={{ fontSize: 56 }}>Golicit</div>
        </div>
        <div style={{ display: "flex", fontSize: 76, lineHeight: 1.1, maxWidth: 940 }}>
          Where ideas take shape and innovation comes alive.
        </div>
        <div style={{ display: "flex", gap: 16, fontSize: 28 }}>
          {[
            ["Education", "#5b8cff", "#070818"],
            ["Hospital & Clinic", "#38d6f5", "#070818"],
            ["Legal", "#a78bfa", "#070818"],
          ].map(([label, bg, fg]) => (
            <div key={label} style={{ display: "flex", padding: "14px 34px", background: bg, color: fg }}>
              {label}
            </div>
          ))}
        </div>
      </div>
    ),
    size
  );
}
