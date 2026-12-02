"use client";
// The auto-apply page's product film. One file per film so each page ships only its own.
import FeatureFilm from "../FeatureFilm";
import film from "../films/auto-apply";

export default function AutoApplyFilm() {
  return <FeatureFilm film={film} mode="player" />;
}
