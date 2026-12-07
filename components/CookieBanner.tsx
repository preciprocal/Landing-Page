"use client";

/**
 * CookieBanner.tsx
 * Cookie consent banner. Rendered from app/layout.tsx.
 *
 * This component previously existed but was never rendered anywhere, and its
 * accept/decline handlers only wrote to localStorage with TODO comments where
 * the gating should have been. That meant the privacy policy's statement that
 * analytics cookies "can be declined" was not actually true.
 *
 * It now records the decision through lib/consent, which fires an event that
 * ConsentedAnalytics listens for. Declining leaves Google Analytics with
 * analytics_storage denied under Consent Mode v2 and never loads Microsoft
 * Clarity at all.
 *
 * Dismissing with the X is treated as declining, not as consent, since silence
 * is not consent under GDPR.
 *
 * Declining stops the third-party scripts and deletes the first-party visitor
 * id, but it does not stop first-party measurement, which continues with no
 * cookie and a server-side identifier that is regenerated daily. The banner
 * copy says so rather than implying that "Essential only" means "not counted",
 * because a banner that overstates what declining does is its own compliance
 * problem. Privacy policy Section 6 has the full description.
 */

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { Cookie, X } from "lucide-react";
import { CONSENT_EVENT, getConsent, setConsent as persistConsent, type ConsentState } from "@/lib/consent";

export default function CookieBanner() {
  const [consent, setConsent] = useState<ConsentState>("accepted"); // default hidden until hydrated
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setConsent(getConsent()); // null = not yet decided → show banner

    // The footer's "Cookie preferences" link clears the decision, which should
    // bring the banner straight back rather than requiring a reload.
    const onChange = () => setConsent(getConsent());
    window.addEventListener(CONSENT_EVENT, onChange);
    return () => window.removeEventListener(CONSENT_EVENT, onChange);
  }, []);

  const handleAccept = () => {
    persistConsent("accepted"); // ConsentedAnalytics grants storage and loads Clarity
    setConsent("accepted");
  };

  const handleDecline = () => {
    persistConsent("declined"); // analytics_storage stays denied, Clarity never loads
    setConsent("declined");
  };

  // Don't render until client hydration is done (avoids SSR mismatch)
  if (!mounted) return null;

  const show = consent === null;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          role="dialog"
          aria-label="Cookie consent"
          aria-live="polite"
          className="fixed bottom-3 left-3 right-3 sm:left-auto sm:right-6 sm:bottom-6 sm:max-w-sm z-[9999]"
        >
          <div className="rounded-2xl border border-white/[0.1] bg-[#0d1221]/95 backdrop-blur-xl shadow-[0_24px_60px_rgba(0,0,0,0.6)] p-4 sm:p-5">
            {/* Close / dismiss */}
            <button
              onClick={handleDecline}
              aria-label="Dismiss"
              className="absolute top-3 right-3 p-1 rounded-lg text-slate-500 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Phones get one short line: the full version covered the hero's
                "Start free" button on a 375px screen. Same meaning, same choice. */}
            <p className="sm:hidden mb-3 pr-6 text-[12px] leading-snug text-slate-300">
              Essential cookies keep you logged in; analytics cookies are optional.{" "}
              <Link href="/privacy" className="text-indigo-400 underline underline-offset-2">
                Privacy policy
              </Link>
            </p>

            <div className="hidden sm:flex items-start gap-3 mb-4">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center flex-shrink-0">
                <Cookie className="w-4 h-4 text-indigo-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white mb-1">
                  We use cookies
                </p>
                <p className="text-[12px] text-slate-400 leading-relaxed">
                  Essential cookies keep you logged in. Analytics cookies (optional)
                  let us recognise you on a return visit. Either way we count visits
                  anonymously, with no cookie and nothing stored on your device.{" "}
                  <Link
                    href="/privacy"
                    className="text-indigo-400 hover:text-indigo-300 transition-colors underline underline-offset-2"
                  >
                    Privacy policy
                  </Link>
                  .
                </p>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleDecline}
                className="flex-1 py-2 px-3 rounded-lg text-[12px] font-semibold text-slate-300 bg-white/[0.05] border border-white/[0.08] hover:bg-white/[0.09] transition-all"
              >
                Essential only
              </button>
              <button
                onClick={handleAccept}
                className="flex-1 py-2 px-3 rounded-lg text-[12px] font-semibold text-white bg-gradient-to-r from-indigo-500 to-purple-500 hover:opacity-90 transition-all"
              >
                Accept all
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}