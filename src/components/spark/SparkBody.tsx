/** Spark's look: a small glowing blue orb with a face. Solid colours only; the glow is a CSS shadow. */
export type Face = "happy" | "talk" | "excited" | "wink" | "curious" | "sleep";

const INK = "#0a1030";

/** The face group (.spark-face) is moved by the parent so the eyes follow the pointer. */
export function SparkBody({ face }: { face: Face }) {
  const closed = face === "excited" || face === "sleep";
  return (
    <svg viewBox="-50 -50 100 100" className="spark-svg" aria-hidden>
      <circle r="35" className="spark-halo" />
      <g className="spark-orbit">
        <circle cx="33" cy="0" r="2.2" fill="#9fd8ff" />
        <circle cx="-30" cy="12" r="1.5" fill="#c9b8ff" />
      </g>
      <circle r="27" fill="#4f86ff" />
      <circle cx="-4" cy="-5" r="21" fill="#679aff" />
      <ellipse cx="-11" cy="-14" rx="7" ry="3.8" fill="#ffffff" opacity="0.75" transform="rotate(-32 -11 -14)" />
      <circle cx="-18" cy="-5" r="1.7" fill="#ffffff" opacity="0.7" />
      <path className="spark-twinkle" d="M22 -30l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6z" fill="#d6ecff" />

      <g className="spark-face">
        {/* cheeks */}
        <circle cx="-15" cy="6" r="3.4" fill="#ff9ad5" opacity="0.45" />
        <circle cx="15" cy="6" r="3.4" fill="#ff9ad5" opacity="0.45" />

        {/* eyes */}
        {closed ? (
          <path
            d={face === "sleep" ? "M-12 -1q3 2.6 6 0M6 -1q3 2.6 6 0" : "M-12 0q3-4 6 0M6 0q3-4 6 0"}
            stroke={INK}
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />
        ) : (
          <g className="spark-blink">
            {face === "wink" ? (
              <path d="M-12 -1q3-3.6 6 0" stroke={INK} strokeWidth="2.2" strokeLinecap="round" fill="none" />
            ) : (
              <>
                <ellipse cx="-9" cy="-1" rx="3.3" ry={face === "curious" ? 4.8 : 4.3} fill={INK} />
                <circle cx="-7.9" cy="-2.6" r="1.2" fill="#fff" />
              </>
            )}
            <ellipse cx="9" cy="-1" rx="3.3" ry={face === "curious" ? 4.8 : 4.3} fill={INK} />
            <circle cx="10.1" cy="-2.6" r="1.2" fill="#fff" />
          </g>
        )}

        {/* mouth */}
        {face === "talk" ? (
          <ellipse cx="0" cy="9" rx="3.6" ry="2.8" fill={INK} className="spark-talk" />
        ) : face === "excited" ? (
          <path d="M-6.5 6.5h13q0 7.5-6.5 7.5t-6.5-7.5z" fill={INK} />
        ) : face === "curious" ? (
          <circle cx="1" cy="9" r="2.2" fill={INK} />
        ) : face === "sleep" ? (
          <path d="M-3 9h6" stroke={INK} strokeWidth="2" strokeLinecap="round" />
        ) : (
          <path d="M-6 7q6 5.5 12 0" stroke={INK} strokeWidth="2.2" strokeLinecap="round" fill="none" />
        )}
      </g>

      {face === "sleep" && (
        <text x="22" y="-22" className="spark-zz">
          z
        </text>
      )}
    </svg>
  );
}
