"use client";
// The interview-study-planner page's product film. One file per film so each page ships only its own.
import FeatureFilm from "../FeatureFilm";
import film from "../films/interview-study-planner";

export default function InterviewStudyPlannerFilm() {
  return <FeatureFilm film={film} mode="player" />;
}
