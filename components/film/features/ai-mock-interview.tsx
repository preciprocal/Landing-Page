"use client";
// The ai-mock-interview page's product film. One file per film so each page ships only its own.
import FeatureFilm from "../FeatureFilm";
import film from "../films/ai-mock-interview";

export default function AiMockInterviewFilm() {
  return <FeatureFilm film={film} mode="player" />;
}
