"use client";
// The job-application-tracker page's product film. One file per film so each page ships only its own.
import FeatureFilm from "../FeatureFilm";
import film from "../films/job-application-tracker";

export default function JobApplicationTrackerFilm() {
  return <FeatureFilm film={film} mode="player" />;
}
