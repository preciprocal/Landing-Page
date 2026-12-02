"use client";
// The linkedin-profile-optimizer page's product film. One file per film so each page ships only its own.
import FeatureFilm from "../FeatureFilm";
import film from "../films/linkedin-profile-optimizer";

export default function LinkedinProfileOptimizerFilm() {
  return <FeatureFilm film={film} mode="player" />;
}
