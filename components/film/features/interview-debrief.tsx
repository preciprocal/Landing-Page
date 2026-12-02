"use client";
// The interview-debrief page's product film. One file per film so each page ships only its own.
import FeatureFilm from "../FeatureFilm";
import film from "../films/interview-debrief";

export default function InterviewDebriefFilm() {
  return <FeatureFilm film={film} mode="player" />;
}
