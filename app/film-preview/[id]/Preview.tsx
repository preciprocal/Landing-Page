"use client";
import { useEffect, useState } from "react";
import Film from "@/components/film/Film";
import { Stage } from "@/components/film/Stage";
import type { FilmDef } from "@/components/film/types";

export default function Preview({ id, mode }: { id: string; mode: "player" | "video" }) {
  const [film, setFilm] = useState<FilmDef | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    import(`@/components/film/films/${id}`).then(m => setFilm(m.default as FilmDef)).catch(e => setErr(String(e)));
  }, [id]);
  return (
    <main className="min-h-screen bg-[#050810] px-6 py-16">
      <div className="mx-auto max-w-[1200px]">
        {err && <p className="text-red-400">{err}</p>}
        {film && <Stage><Film film={film} mode={mode} /></Stage>}
      </div>
    </main>
  );
}
