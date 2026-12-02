"use client";
// The chrome-extension page's product film. One file per film so each page ships only its own.
import FeatureFilm from "../FeatureFilm";
import film from "../films/chrome-extension";

export default function ChromeExtensionFilm() {
  return <FeatureFilm film={film} mode="video" />;
}
