"use client";

import { ParticleJourney } from "./ParticleJourney";

/** The particle field behind the whole home page. */
export function HeroBackdrop() {
  return <ParticleJourney />;
}

/** The right-hand side of the hero on wide screens: room for the particles to form the Golicit logo. */
export function HeroSide() {
  return <div className="hidden h-[min(68svh,40rem)] lg:block" aria-hidden />;
}
