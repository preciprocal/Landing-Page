"use client";
// A product film in a feature page's hero: a short honest label, then the
// film in its Stage. The film module is passed in, so each page only ships
// its own film.
import { cn } from "@/lib/utils";
import { LABEL } from "@/components/page/Layout";
import Film from "./Film";
import { Stage } from "./Stage";
import type { FilmDef } from "./types";

export default function FeatureFilm({ film, mode = "player", className }: { film: FilmDef; mode?: "player" | "video"; className?: string }) {
  return (
    <div className={cn("relative mx-auto max-w-[1240px]", className)}>
      <p className={cn("mb-3 text-center text-slate-500", LABEL)}>The real app, with example data</p>
      <Stage><Film film={film} mode={mode} /></Stage>
    </div>
  );
}
