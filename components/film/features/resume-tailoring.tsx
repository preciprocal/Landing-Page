"use client";
// The resume-tailoring page's product film. One file per film so each page ships only its own.
import FeatureFilm from "../FeatureFilm";
import film from "../films/resume-tailoring";

export default function ResumeTailoringFilm() {
  return <FeatureFilm film={film} mode="player" />;
}
