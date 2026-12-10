"use client";

import { useEffect, useState } from "react";
import { City } from "./City";
import { ParticleJourney } from "./ParticleJourney";

type Mode = "particles" | "city";

/** Which hero visual to show. The particle field is the default; add ?hero=city to the address to see the city. */
function useMode(): Mode | null {
  const [mode, setMode] = useState<Mode | null>(null);
  useEffect(() => {
    setMode(new URLSearchParams(window.location.search).get("hero") === "city" ? "city" : "particles");
  }, []);
  return mode;
}

/** The particle field behind the whole home page (not used with the city). */
export function HeroBackdrop() {
  return useMode() === "particles" ? <ParticleJourney /> : null;
}

/** The right-hand side of the hero: the city, or room for the particle shapes with a hint. */
export function HeroSide() {
  const mode = useMode();
  if (mode === "city") return <City />;
  return (
    <div className="hidden h-[min(68svh,40rem)] items-end justify-center lg:flex" aria-hidden={mode === null}>
      {mode === "particles" && <p className="pf-hint">Move through the particles. Click anywhere to shape them.</p>}
    </div>
  );
}
