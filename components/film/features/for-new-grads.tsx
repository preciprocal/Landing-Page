"use client";
// The for-new-grads page's product film. One file per film so each page ships only its own.
import FeatureFilm from "../FeatureFilm";
import film from "../films/for-new-grads";

export default function ForNewGradsFilm() {
  return <FeatureFilm film={film} mode="player" />;
}
