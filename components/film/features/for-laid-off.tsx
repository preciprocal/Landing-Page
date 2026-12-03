"use client";
// The for-laid-off page's product film. One file per film so each page ships only its own.
import FeatureFilm from "../FeatureFilm";
import film from "../films/for-laid-off";

export default function ForLaidOffFilm() {
  return <FeatureFilm film={film} mode="player" />;
}
