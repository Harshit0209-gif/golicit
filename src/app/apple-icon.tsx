import { ImageResponse } from "next/og";
import { MARK_PATHS } from "@/components/brand/paths";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#fff" }}>
        <svg width="124" height="127" viewBox="0 0 264 271">
          {MARK_PATHS.map((d) => (
            <path key={d.slice(0, 20)} d={d} fill="#6c63c4" />
          ))}
        </svg>
      </div>
    ),
    size
  );
}
