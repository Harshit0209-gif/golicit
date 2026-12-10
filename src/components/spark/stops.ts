import type { Face } from "./SparkBody";

/**
 * Where Spark sits in each section and what it says there.
 * `side` is the screen edge Spark keeps to on wide screens; `y` is how far down the screen (0 to 1).
 * On phones Spark always docks at the bottom right.
 */
export type Stop = { id: string; side: "left" | "right"; y: number; face: Face; text: string; offer?: "tour" | "chat" };

export const STOPS: Stop[] = [
  {
    id: "home",
    side: "right",
    y: 0.88,
    face: "happy",
    text: "Hi, I'm Spark! Want me to show you around? I'll float through the page and explain each part of Golicit.",
    offer: "tour",
  },
  {
    id: "about",
    side: "right",
    y: 0.2,
    face: "wink",
    text: "This is us: a West Bengal team building software that schools, clinics and law firms use every working day.",
  },
  {
    id: "solutions",
    side: "right",
    y: 0.86,
    face: "excited",
    text: "Ooh, this is everything we build! Keep scrolling and I'll spin the ring through each service.",
  },
  {
    id: "products",
    side: "right",
    y: 0.15,
    face: "excited",
    text: "Our own platforms! These are real screens from systems running today, on a laptop and on a phone.",
  },
  {
    id: "work",
    side: "left",
    y: 0.82,
    face: "curious",
    text: "The sectors we work in. Point at one to see what we deliver there.",
  },
  {
    id: "technology",
    side: "right",
    y: 0.8,
    face: "happy",
    text: "The tools we build with, from the screen you tap down to the server it runs on.",
  },
  {
    id: "process",
    side: "right",
    y: 0.52,
    face: "curious",
    text: "How we work, in six steps. Keep scrolling and watch each one light up in turn!",
  },
  {
    id: "why",
    side: "right",
    y: 0.5,
    face: "wink",
    text: "Why pick Golicit? Point at a panel to open it.",
  },
  {
    id: "contact",
    side: "left",
    y: 0.8,
    face: "happy",
    text: "Want to send us a query? I can ask you a few quick questions and fill in the form for you!",
    offer: "chat",
  },
];
