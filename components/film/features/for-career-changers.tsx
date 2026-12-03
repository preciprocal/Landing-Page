"use client";
// The for-career-changers page's product film. One file per film so each page ships only its own.
import FeatureFilm from "../FeatureFilm";
import film from "../films/for-career-changers";

export default function ForCareerChangersFilm() {
  return <FeatureFilm film={film} mode="player" />;
}
