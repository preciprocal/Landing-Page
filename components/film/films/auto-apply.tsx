"use client";
// The Auto-apply film: the homepage film's Jobs, Auto-apply and employer form
// scenes, then the job arriving in the tracker as Applied. Same screens, same
// example data (Google's E-Verify state and H-1B figures are real USCIS data).
// What Auto-apply does and does not do comes from the Dashboard:
// components/apply/AutoRun.tsx, app/(root)/apply/[id]/page.tsx and the
// extension's external-apply.js: it tailors the resume with fact-checked
// changes, writes the cover letter, hands both to the extension and opens the
// employer's form; the extension fills it without guessing sensitive answers;
// the student submits it herself.
import { Accent } from "../cards";
import type { Scene } from "../engine";
import type { FilmDef } from "../types";
import HOME_FILM from "./home";

const [, jobs, autoapply, portal] = HOME_FILM.scenes;

const tracker: Scene = {
  id: "tracker", chapter: "In your tracker", ms: 4300,
  captions: [
    { from: 300, to: 2200, text: "Submitted. It lands in your tracker as Applied.", tone: "fix" },
    { from: 2300, to: 4200, text: "With its E-Verify and H-1B record on the card.", tone: "fix" },
  ],
  shots: [{ at: 600, dur: 900, target: "gcard", fill: 0.8, max: 1.9 }],
  lifts: [],
  points: [{ at: 1900, target: "gh1b", move: 900, ax: 0.4 }],
  cursorOut: 3600,
};

const AUTO_APPLY_FILM: FilmDef = {
  id: "auto-apply",
  label: "A short film of Preciprocal's Auto-apply with example data: a student turns on Auto-apply for a job in the job feed, Auto-apply tailors her resume with fact-checked changes and writes a cover letter, opens the employer's form for the Chrome extension to fill without guessing sponsorship answers, she submits it herself, and the job appears in her tracker as Applied.",
  scenes: [jobs, autoapply, portal, tracker],
  screens: HOME_FILM.screens.slice(1, 5),
  still: 1,
  lift: HOME_FILM.lift,
  end: {
    headline: <>Every application with <Accent>its own resume and letter.</Accent></>,
    note: "You check every answer and submit it yourself.",
  },
};

export default AUTO_APPLY_FILM;
