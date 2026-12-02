"use client";
// The cold-email-generator page's product film. One file per film so each page ships only its own.
import FeatureFilm from "../FeatureFilm";
import film from "../films/cold-email-generator";

export default function ColdEmailGeneratorFilm() {
  return <FeatureFilm film={film} mode="player" />;
}
