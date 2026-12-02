"use client";
// The cover-letter-generator page's product film. One file per film so each page ships only its own.
import FeatureFilm from "../FeatureFilm";
import film from "../films/cover-letter-generator";

export default function CoverLetterGeneratorFilm() {
  return <FeatureFilm film={film} mode="player" />;
}
