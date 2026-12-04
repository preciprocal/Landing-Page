/**
 * app/alerts/unsubscribed/page.tsx
 * Where an unsubscribe link from a free-tool alert lands. Not indexed.
 */

import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { BODY, BTN_SECONDARY, PAD } from "@/components/page/Layout";

export const metadata: Metadata = {
  title: "Unsubscribed",
  robots: { index: false, follow: false },
};

export default async function Unsubscribed({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const failed = (await searchParams).error === "1";
  return (
    <div data-accent="indigo" className="flex min-h-screen flex-col bg-[#050810]">
      <Navbar />
      <main className={`flex flex-1 items-center justify-center py-28 ${PAD}`}>
        <div className="mx-auto max-w-lg text-center">
          <h1 className="text-2xl font-semibold tracking-[-0.03em] text-white sm:text-3xl">
            {failed ? "That link did not work" : "You are unsubscribed"}
          </h1>
          <p className={`mx-auto mt-3 ${BODY}`}>
            {failed
              ? "The link may be incomplete. Email support@preciprocal.com and we will take you off the list by hand."
              : "We will not send you any more alerts or tips from our free tools."}
          </p>
          <Link href="/" className={`${BTN_SECONDARY} mt-8`}>Back to Preciprocal</Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
