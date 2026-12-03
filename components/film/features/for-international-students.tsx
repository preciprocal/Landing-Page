"use client";
// The for-international-students page's product film. One file per film so each page ships only its own.
import FeatureFilm from "../FeatureFilm";
import film from "../films/for-international-students";

export default function ForInternationalStudentsFilm() {
  return <FeatureFilm film={film} mode="player" />;
}
