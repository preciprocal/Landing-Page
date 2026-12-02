"use client";
// The recruiter-contact-finder page's product film. One file per film so each page ships only its own.
import FeatureFilm from "../FeatureFilm";
import film from "../films/recruiter-contact-finder";

export default function RecruiterContactFinderFilm() {
  return <FeatureFilm film={film} mode="player" />;
}
