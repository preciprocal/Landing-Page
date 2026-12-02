// Development-only preview of one product film: /film-preview/<id> renders
// components/film/films/<id>.tsx. Returns 404 in production builds.
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Preview from "./Preview";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ mode?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { id } = await params;
  const { mode } = await searchParams;
  if (!/^[a-z0-9-]+$/.test(id)) notFound();
  return <Preview id={id} mode={mode === "video" ? "video" : "player"} />;
}
