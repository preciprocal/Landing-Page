"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, GraduationCap, ChevronRight } from "lucide-react";
import { APP_URL } from "@/lib/site";

const STORAGE_KEY = "preciprocal-toast-dismissed";

export default function ScrollToast() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem(STORAGE_KEY)) return;

    let shown = false;

    const checkScroll = () => {
      if (shown) return;
      const scrollPercent = window.scrollY / (document.body.scrollHeight - window.innerHeight);
      if (scrollPercent > 0.3) {
        shown = true;
        setVisible(true);
        window.removeEventListener("scroll", checkScroll);
      }
    };

    const timer = setTimeout(() => {
      window.addEventListener("scroll", checkScroll, { passive: true });
      checkScroll();
    }, 20000);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", checkScroll);
    };
  }, []);

  const dismiss = () => {
    setVisible(false);
    sessionStorage.setItem(STORAGE_KEY, "1");
  };

  // Auto-dismiss after 15 seconds
  useEffect(() => {
    if (!visible) return;
    const t = setTimeout(dismiss, 15000);
    return () => clearTimeout(t);
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-6 right-6 z-[60] max-w-[300px]"
        >
          <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0a0f1e]/95 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.8)] backdrop-blur-xl">
            {/* Card body */}
            <div className="relative p-4">
              {/* Dismiss */}
              <button
                onClick={dismiss}
                className="absolute top-3 right-3 p-1 rounded-md hover:bg-white/[0.06] text-slate-600 hover:text-slate-300 transition-colors cursor-pointer z-20"
                aria-label="Dismiss"
              >
                <X className="w-3.5 h-3.5" />
              </button>

              <div className="flex items-start gap-3">
                {/* Icon */}
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500">
                  <GraduationCap className="h-5 w-5 text-white" />
                </div>

                <div className="pr-4 flex-1">
                  <p className="text-[13px] font-bold text-white mb-0.5">Student? 1 month free.</p>
                  <p className="text-[11px] text-slate-400 leading-relaxed mb-3">
                    Verify your .edu email for a free month of Pro. No card needed.
                  </p>
                  <a
                    href={`${APP_URL}/sign-up`}
                    className="group inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-500 px-4 py-2 text-[11px] font-semibold text-white transition-opacity hover:opacity-90"
                  >
                    Claim free month
                    <ChevronRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
                  </a>
                </div>
              </div>

              {/* Auto-dismiss progress bar */}
              <div className="mt-3 h-px overflow-hidden rounded-full bg-white/[0.06]">
                <motion.div
                  initial={{ width: "100%" }}
                  animate={{ width: "0%" }}
                  transition={{ duration: 15, ease: "linear" }}
                  className="h-full rounded-full bg-white/20"
                />
              </div>
            </div>
          </div>

        </motion.div>
      )}
    </AnimatePresence>
  );
}