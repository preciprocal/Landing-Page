"use client";
// The homepage product film: about 54 seconds that play like a launch video.
// A window of the Preciprocal app shows six screens from one student's search
// (the OPT clock, adding a job and checking the employer, tailoring the
// resume, the interview being scheduled, the AI interview panel, and the
// feedback). Every scene opens on a calm wide shot, pushes in to its subject
// while the rest of the window falls into shadow, plays its moment, and pulls
// back out. A pointer moves on soft curves and clicks through the app. Key
// figures lift out into a larger card, hold, and melt back into their row. It
// ends on an end card (logo, headline, buttons), which dissolves into the
// first wide shot as the film loops.
//
// One requestAnimationFrame loop is the clock. Every frame it writes the
// camera, spotlight, pointer, lifted cards and end card straight to the DOM as
// transforms and opacity; React only hears about it ten times a second (the
// screens' own small animations, the captions, the sidebar). It runs only
// while the film is on screen, the tab is visible and nobody pressed pause.
// With reduced motion it does not start on its own: it shows one still frame
// and the play button.
//
// The engine is the one the Sectira homepage film uses (Desktop/Sectira,
// components/marketing/fx/HeroDemo.tsx).
import { AnimatePresence, motion, useInView } from "framer-motion";
import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Play, Search, Bell } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSafeReducedMotion } from "@/components/page/useSafeReducedMotion";
import { EndCard, LiftContent } from "./cards";
import { NAV, STEPS, STILL_STEP, STUDENT, type NavKey } from "./data";
import {
  BEAT_MS, CANVAS, DISSOLVE, FADE_IN, IDENTITY, OUTRO, OUTRO_AWAY, OUTRO_BEATS, POINTS, SCENES, SCREEN_COUNT, STARTS, TOTAL,
  canvasFor, clamp01, easeCam, easeOut, frameRect, liftAt, locate, pointerAt, viewAt, type CanvasKind, type Rect, type Shot, type View,
} from "./film";
import { EASE } from "./parts";
import { SCREENS } from "./screens";

const PAD = "p-5 pb-8";
const LIFTS = SCENES.flatMap((s, scene) => s.lifts.map(l => ({ ...l, scene })));
const QUANTUM = 100;
const SPOT_FADE = 48;
const EDGE = 56;

type Coarse = { scene: number; q: number; loop: number; dissolve: boolean };
const STILL_COARSE: Coarse = { scene: STILL_STEP, q: 0, loop: 0, dissolve: false };
type Env = { kind: CanvasKind; k: number; w: number; h: number; still: boolean; stillScene: number };

const fmtTime = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`;
const px = (n: number) => `${n.toFixed(2)}px`;

export default function HeroFilm() {
  const rootRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const spotRef = useRef<HTMLDivElement>(null);
  const edgeRef = useRef<HTMLDivElement>(null);
  const curRef = useRef<HTMLDivElement>(null);
  const ripRef = useRef<HTMLDivElement>(null);
  const dimRef = useRef<HTMLDivElement>(null);
  const outroRef = useRef<HTMLDivElement>(null);
  const sizeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const contentRefs = useRef<(HTMLDivElement | null)[]>([]);
  const fillRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const rects = useRef(new Map<string, Rect | null>());
  const filmT = useRef(0);
  const fromOutro = useRef(false);
  const lastMatrix = useRef("");
  const coarseRef = useRef<Coarse>(STILL_COARSE);
  const envRef = useRef<Env | null>(null);

  const inView = useInView(rootRef, { margin: "0px 0px -15% 0px" });
  const reduce = useSafeReducedMotion();
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);
  const [coarse, setCoarse] = useState<Coarse>(STILL_COARSE);
  const [seek, setSeek] = useState({ T: 0, run: 0 });
  const [started, setStarted] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [stillScene] = useState(STILL_STEP);

  const live = started;
  const still = !live;
  const running = live && inView && !tabHidden && !userPaused;
  const scene = still ? stillScene : coarse.scene;
  const local = still ? 0 : coarse.q;
  const S = SCENES[scene];
  const screen = Math.min(scene, SCREEN_COUNT - 1);
  const step = STEPS[screen];
  const kind: CanvasKind = dims ? canvasFor(dims.w) : "wide";
  const cv = CANVAS[kind];

  const start = useCallback((T = 0) => {
    setStarted(true);
    setSeek(s => ({ T, run: s.run + 1 }));
    setCoarse({ scene: locate(T).scene, q: 0, loop: 0, dissolve: false });
  }, []);

  // The film starts from the beginning the first time it comes into view
  // (unless the device asks for reduced motion: then it waits for Play).
  if (!reduce && inView && !started) start(0);

  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    onVis();
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  useLayoutEffect(() => {
    const el = viewRef.current;
    if (!el) return;
    const measure = () => setDims(d => (d && d.w === el.offsetWidth && d.h === el.offsetHeight ? d : { w: el.offsetWidth, h: el.offsetHeight }));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    document.fonts?.ready.then(() => rects.current.clear());
    return () => ro.disconnect();
  }, []);

  /** Where an element sits on the canvas: read from that screen's finished copy, or from the sidebar. */
  const rectOf = useCallback((sceneIdx: number, target: string): Rect | null => {
    const key = `${sceneIdx}:${target}`;
    if (rects.current.has(key)) return rects.current.get(key)!;
    const canvas = canvasRef.current;
    const sel = `[data-cam="${target}"]`;
    const el = sizeRefs.current[Math.min(sceneIdx, SCREEN_COUNT - 1)]?.querySelector<HTMLElement>(sel) ?? canvas?.querySelector<HTMLElement>(`aside ${sel}`);
    let r: Rect | null = null;
    if (el && canvas) {
      let x = 0, y = 0, n: HTMLElement | null = el;
      while (n && n !== canvas) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent as HTMLElement | null; }
      if (n === canvas && el.offsetWidth) r = { x, y, w: el.offsetWidth, h: el.offsetHeight };
    }
    rects.current.set(key, r);
    return r;
  }, []);

  /** Draws the frame at film time T. */
  const paint = useCallback((T: number) => {
    const env = envRef.current, canvas = canvasRef.current;
    if (!env || !canvas) return;
    const { kind: kd, k, w, h } = env;
    const at = env.still ? { scene: env.stillScene, local: 0 } : locate(T);
    const sc = at.scene, lc = at.local;
    const frame = (si: number) => (s: Shot) => {
      const r = s.target ? rectOf(si, s.target) : null;
      return r ? { cam: frameRect(r, kd, k, s), rect: r } : null;
    };
    const view: View = env.still || sc === OUTRO ? { cam: IDENTITY, rect: null, focus: 0 } : viewAt(SCENES[sc], lc, frame(sc));
    const cam = view.cam;
    const dissolving = !env.still && sc === 0 && fromOutro.current && lc < DISSOLVE;

    // Camera, and the window receding into the end card.
    let a = k * cam.z, e = k * cam.x, f = k * cam.y, op = 1;
    const away = sc === OUTRO ? (env.still ? 1 : easeOut(clamp01(lc / OUTRO_AWAY))) : 0;
    if (away) {
      const s2 = 1 - 0.08 * away;
      e = w / 2 + s2 * (e - w / 2); f = h / 2 + s2 * (f - h / 2); a *= s2; op = 1 - away;
    }
    if (sc === 0 && !env.still && !fromOutro.current) op = Math.min(op, easeOut(clamp01(lc / FADE_IN)));
    const m = `matrix(${a.toFixed(5)},0,0,${a.toFixed(5)},${e.toFixed(2)},${f.toFixed(2)})`;
    canvas.style.willChange = m !== lastMatrix.current && !env.still ? "transform" : "auto";
    lastMatrix.current = m;
    canvas.style.transform = m;
    canvas.style.opacity = String(op);
    const toScreen = (x: number, y: number) => ({ x: a * x + e, y: a * y + f });

    // The spotlight: four soft-edged bands of shadow around the subject.
    const spot = spotRef.current;
    if (spot) {
      const on = view.focus > 0.001 && view.rect;
      spot.style.visibility = on ? "visible" : "hidden";
      if (on && view.rect) {
        const r = view.rect, g = 8 * a;
        const p0 = toScreen(r.x, r.y), p1 = toScreen(r.x + r.w, r.y + r.h);
        spot.style.opacity = String(view.focus);
        const [top, bottom, left, right] = Array.from(spot.children) as HTMLElement[];
        top.style.transform = `translateY(${px(p0.y - g - h)})`;
        bottom.style.transform = `translateY(${px(p1.y + g)})`;
        left.style.transform = `translateX(${px(p0.x - g - w)})`;
        right.style.transform = `translateX(${px(p1.x + g)})`;
      }
      const edges = edgeRef.current;
      if (edges) {
        edges.style.visibility = on ? "visible" : "hidden";
        if (on && view.rect) {
          const r = view.rect, p0 = toScreen(r.x, r.y), p1 = toScreen(r.x + r.w, r.y + r.h);
          const gaps = [p0.y, h - p1.y, p0.x, w - p1.x];
          (Array.from(edges.children) as HTMLElement[]).forEach((el, i) => { el.style.opacity = String(view.focus * clamp01((gaps[i] - 12) / EDGE)); });
        }
      }
    }

    // The pointer.
    const cur = curRef.current, rip = ripRef.current;
    if (cur && rip) {
      const cvs = CANVAS[kd];
      const ptr = env.still ? null : pointerAt(T, i => {
        const pt = POINTS[i], r = rectOf(pt.scene, pt.target);
        return r ? { x: r.x + r.w * (pt.ax ?? 0.5), y: r.y + r.h * (pt.ay ?? 0.5) } : null;
      }, { x: cvs.w * 0.74, y: cvs.h * 0.94 });
      if (!ptr || ptr.show <= 0.001) { cur.style.visibility = "hidden"; rip.style.visibility = "hidden"; }
      else {
        const p = toScreen(ptr.x, ptr.y);
        const size = (kd === "phone" ? 0.66 : 0.9) * (1 + 0.22 * (cam.z - 1)) * (1 - 0.14 * ptr.press);
        cur.style.visibility = "visible";
        cur.style.opacity = String(ptr.show);
        cur.style.transform = `translate(${px(p.x)},${px(p.y)}) scale(${size.toFixed(4)})`;
        if (ptr.ripple) {
          const rp = toScreen(ptr.ripple.x, ptr.ripple.y), q = easeOut(ptr.ripple.p);
          rip.style.visibility = "visible";
          rip.style.opacity = String(0.6 * (1 - ptr.ripple.p) * ptr.show);
          rip.style.transform = `translate(${px(rp.x)},${px(rp.y)}) scale(${((kd === "phone" ? 0.7 : 1) * (0.25 + 0.95 * q)).toFixed(4)})`;
        } else rip.style.visibility = "hidden";
      }
    }

    // Lifted cards fly from where their element is on screen to the middle, and back.
    let dim = 0;
    LIFTS.forEach((l, i) => {
      const card = cardRefs.current[i], content = contentRefs.current[i];
      if (!card || !content) return;
      const st = l.scene !== sc ? null
        : env.still ? (SCENES[sc].lifts[0]?.id === l.id ? { fly: 1, shell: 1, content: 1, hold: 0 } : null)
        : liftAt(l, lc);
      if (!st) { card.style.visibility = "hidden"; card.style.opacity = "0"; card.style.willChange = "auto"; return; }
      dim = Math.max(dim, st.fly);
      const r = rectOf(l.scene, l.target);
      const cw = card.offsetWidth, ch = card.offsetHeight;
      const b = 1 + 0.012 * easeCam(st.hold);
      let tx = 0, ty = 0, sx = b, sy = b;
      if (r && st.fly < 1) {
        const q = 1 - st.fly, rw = a * r.w, rh = a * r.h;
        tx = (a * r.x + e + rw / 2 - (card.offsetLeft + cw / 2)) * q;
        ty = (a * r.y + f + rh / 2 - (card.offsetTop + ch / 2)) * q;
        sx = rw / cw + (b - rw / cw) * st.fly;
        sy = rh / ch + (b - rh / ch) * st.fly;
      }
      card.style.visibility = "visible";
      card.style.opacity = String(st.shell);
      card.style.transform = `translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) scale(${sx.toFixed(4)},${sy.toFixed(4)})`;
      card.style.willChange = st.fly > 0 && st.fly < 1 ? "transform" : "auto";
      content.style.opacity = String(st.content);
    });
    if (dimRef.current) dimRef.current.style.opacity = String(dim);

    // The end card: it comes in as the window recedes, and dissolves into the first scene.
    const outro = outroRef.current;
    if (outro) {
      const o = sc === OUTRO ? away : dissolving ? 1 - easeCam(clamp01((lc - 200) / (DISSOLVE - 200))) : 0;
      const body = outro.querySelector<HTMLElement>('[data-outro="body"]');
      if (body) body.style.opacity = dissolving ? String(1 - easeOut(clamp01(lc / 380))) : "";
      outro.style.opacity = String(o);
      outro.style.visibility = o > 0.001 ? "visible" : "hidden";
      if (o > 0.001) {
        const beat = (name: string, from: number, dy: number, scale = 0) => {
          const el = outro.querySelector<HTMLElement>(`[data-outro="${name}"]`);
          if (!el) return;
          const p = env.still || sc !== OUTRO ? 1 : easeOut(clamp01((lc - from) / BEAT_MS));
          el.style.opacity = String(p);
          const tf = [dy ? `translateY(${px((1 - p) * dy)})` : "", scale ? `scale(${(1 + scale * (1 - p)).toFixed(4)})` : ""].join(" ").trim();
          el.style.transform = p < 1 ? tf : "";
        };
        beat("glow", OUTRO_BEATS.glow, 0, -0.18);
        beat("word", OUTRO_BEATS.word, 14, 0.03);
        beat("head", OUTRO_BEATS.head, 16, 0.03);
        beat("cta", OUTRO_BEATS.cta, 12);
        beat("note", OUTRO_BEATS.note, 8);
      }
    }

    // Progress.
    fillRefs.current.forEach((el, i) => {
      if (!el) return;
      const v = env.still ? (i === sc ? 1 : 0) : i < sc ? 1 : i === sc ? lc / SCENES[i].ms : 0;
      el.style.transform = `scaleX(${v.toFixed(4)})`;
    });

    // Tell React about the scene and roughly where in it we are.
    if (!env.still) {
      const prev = coarseRef.current;
      const q = Math.floor(lc / QUANTUM) * QUANTUM;
      const loop = prev.loop + (sc < prev.scene ? 1 : 0);
      if (sc !== prev.scene || q !== prev.q || dissolving !== prev.dissolve) {
        coarseRef.current = { scene: sc, q, loop, dissolve: dissolving };
        setCoarse(coarseRef.current);
      }
    }
  }, [rectOf]);

  // Keep what painting needs in a ref, and redraw when it changes or the film is not running.
  useLayoutEffect(() => {
    if (!dims) return;
    const prevKind = envRef.current?.kind;
    envRef.current = { kind, k: dims.w / CANVAS[kind].w, w: dims.w, h: dims.h, still, stillScene };
    if (prevKind !== kind) rects.current.clear();
    if (!running) paint(filmT.current);
  });

  useLayoutEffect(() => {
    filmT.current = seek.T;
    fromOutro.current = false;
    coarseRef.current = { ...coarseRef.current, scene: locate(seek.T).scene, q: 0, dissolve: false };
  }, [seek]);

  useEffect(() => {
    if (!running) return;
    let raf = 0, last = performance.now();
    const frame = (now: number) => {
      const next = filmT.current + Math.min(64, Math.max(0, now - last));
      if (next >= TOTAL) fromOutro.current = true;
      else if (locate(next).scene !== 0) fromOutro.current = false;
      filmT.current = next % TOTAL;
      last = now;
      paint(filmT.current);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [running, paint]);

  const go = (i: number) => {
    if (still) { start(STARTS[i]); return; }
    setSeek(s => ({ T: STARTS[i], run: s.run + 1 }));
    setCoarse(c => ({ ...c, scene: i, q: 0, dissolve: false }));
  };

  const togglePlay = () => {
    if (still) { start(0); setUserPaused(false); return; }
    setUserPaused(p => !p);
  };

  const Screen = SCREENS[screen];
  const t = still || screen !== scene ? Number.POSITIVE_INFINITY : local;
  // The sidebar follows the pointer's click, a moment before the next screen comes in.
  const nav: NavKey = !still && S.navAt !== undefined && local >= S.navAt && STEPS[screen + 1] ? STEPS[screen + 1].nav : step.nav;
  const showCaption = !!S.caption && (still || (local >= S.cap[0] && local < S.cap[1]));
  const runKey = `${seek.run}-${coarse.loop}`;
  const ready = !!dims;

  // The hidden, finished copies of every screen. They are what the camera measures.
  const sizing = useMemo(() => SCREENS.map((Sc, i) => (
    <div key={i} ref={el => { sizeRefs.current[i] = el; }} className={cn(PAD, "invisible col-start-1 row-start-1")}>
      <Sc t={Number.POSITIVE_INFINITY} live={false} />
    </div>
  )), []);

  return (
    <div ref={rootRef} role="region" aria-roledescription="animated demo"
      aria-label="A short film of the Preciprocal app with example data: the OPT unemployment day count, adding a job and checking the employer's E-Verify and H-1B record, tailoring a resume, scheduling an interview, practising with an AI interview panel, and the feedback."
      className={cn("group/film relative w-full bg-[#0b0c0e] font-sans", !running && "hd-paused")}>
      <div ref={viewRef} className={cn("relative aspect-[5/3] overflow-hidden transition-opacity duration-500", ready ? "opacity-100" : "opacity-0")}>
        {/* The app window, at canvas size, moved by the camera. */}
        <div ref={canvasRef} aria-hidden="true" style={{ width: cv.w, height: cv.h }}
          className="absolute left-0 top-0 flex origin-top-left select-none bg-[#08090a] text-left">
          <aside className="flex w-[200px] shrink-0 flex-col gap-4 border-r border-white/[0.06] bg-[#0a0b0c] px-2.5 py-3">
            <div className="flex h-7 items-center gap-2 px-1.5">
              <Image src="/logo.png" alt="" width={30} height={30} className="h-[24px] w-[24px] rounded-[7px]" />
              <span className="text-[14px] font-semibold tracking-[-0.01em] text-[#f7f8f8]">Preciprocal</span>
            </div>
            <div className="flex items-center gap-2.5 rounded-lg border border-white/[0.07] bg-white/[0.025] px-2.5 py-2">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#6e79d6]/20 text-[11px] font-semibold text-[#a3aaf0]">{STUDENT.initials}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[12.5px] font-medium text-[#f7f8f8]">{STUDENT.name} Khan</span>
                <span className="block truncate text-[10.5px] text-[#8a8f98]">{STUDENT.email}</span>
              </span>
            </div>
            <div>
              <p className="px-2 pb-1 text-[11px] font-medium uppercase tracking-[0.08em] text-[#62666d]">Menu</p>
              <ul className="space-y-px">
                {NAV.map(n => {
                  const on = n.id === nav;
                  const I = n.icon;
                  return (
                    <li key={n.id} data-cam={`nav-${n.id}`} className={cn("relative flex h-8 items-center gap-2.5 rounded-md px-2 text-[12.5px] transition-colors duration-200", on ? "font-medium text-[#f7f8f8]" : "text-[#8a8f98]")}>
                      <span className={cn("absolute inset-0 rounded-md bg-white/[0.06] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.07)] transition-opacity duration-200", on ? "opacity-100" : "opacity-0")} />
                      <I size={15} className={cn("relative transition-colors duration-200", on ? "text-[#a3aaf0]" : "text-[#62666d]")} />
                      <span className="relative truncate">{n.label}</span>
                      {n.isNew && <span className="relative ml-auto rounded bg-[#6e79d6]/15 px-1 text-[9px] font-semibold text-[#a3aaf0]">NEW</span>}
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className="mt-auto rounded-lg border border-white/[0.07] bg-white/[0.02] p-2.5">
              <p className="flex items-center justify-between text-[11px] text-[#8a8f98]">Your plan<span className="rounded bg-[#6e79d6]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#a3aaf0]">Pro</span></p>
              <p className="mt-2 rounded-md bg-white/[0.06] py-1.5 text-center text-[11px] font-medium text-[#d0d3d8]">Upgrade to Premium</p>
            </div>
          </aside>

          <div className="flex min-w-0 flex-1 flex-col">
            <div className="flex h-12 shrink-0 items-center gap-3 border-b border-white/[0.06] px-5">
              <AnimatePresence initial={false} mode="wait">
                <motion.p key={step.title} className="min-w-0 truncate text-[14px] font-medium tracking-[-0.01em] text-[#f7f8f8]"
                  initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0, transition: { duration: 0.3, ease: EASE } }} exit={{ opacity: 0, y: -4, transition: { duration: 0.18, ease: "easeIn" } }}>
                  {step.title}
                </motion.p>
              </AnimatePresence>
              <span className="ml-auto flex h-8 w-[240px] items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.02] px-2.5 text-[11.5px] text-[#62666d]"><Search size={13} />Search pages and FAQs</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] text-[#8a8f98]"><Bell size={14} /></span>
              <span className="flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.08] px-2 text-[11.5px] text-[#d0d3d8]">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#6e79d6]/20 text-[9px] font-semibold text-[#a3aaf0]">{STUDENT.initials}</span><ChevronDown size={12} className="text-[#62666d]" />
              </span>
            </div>

            <div className="relative grid min-h-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_bottom,black_calc(100%-28px),transparent)]">
              {sizing}
              {/* One screen leaves before the next comes in, so their text never overlaps. */}
              <AnimatePresence initial={false} mode="wait">
                <motion.div key={`${screen}-${seek.run}`} className={cn(PAD, "col-start-1 row-start-1")}
                  initial={{ opacity: 0, scale: 0.99 }} animate={{ opacity: 1, scale: 1, transition: { duration: 0.5, ease: EASE } }}
                  exit={{ opacity: 0, transition: { duration: 0.22, ease: "easeIn" } }}>
                  <Screen t={t} live={live} />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* The spotlight on the subject of a close-up. */}
        <div ref={spotRef} aria-hidden="true" className="pointer-events-none invisible absolute inset-0 opacity-0">
          <div className="absolute inset-0" style={{ background: `linear-gradient(to top, transparent, rgb(9 10 12 / 0.82) ${SPOT_FADE}px)` }} />
          <div className="absolute inset-0" style={{ background: `linear-gradient(to bottom, transparent, rgb(9 10 12 / 0.82) ${SPOT_FADE}px)` }} />
          <div className="absolute inset-0" style={{ background: `linear-gradient(to left, transparent, rgb(9 10 12 / 0.82) ${SPOT_FADE}px)` }} />
          <div className="absolute inset-0" style={{ background: `linear-gradient(to right, transparent, rgb(9 10 12 / 0.82) ${SPOT_FADE}px)` }} />
        </div>
        <div ref={edgeRef} aria-hidden="true" className="pointer-events-none invisible absolute inset-0">
          <div className="absolute inset-x-0 top-0 bg-[linear-gradient(to_bottom,#090a0c,transparent)]" style={{ height: EDGE }} />
          <div className="absolute inset-x-0 bottom-0 bg-[linear-gradient(to_top,#090a0c,transparent)]" style={{ height: EDGE }} />
          <div className="absolute inset-y-0 left-0 bg-[linear-gradient(to_right,#090a0c,transparent)]" style={{ width: EDGE }} />
          <div className="absolute inset-y-0 right-0 bg-[linear-gradient(to_left,#090a0c,transparent)]" style={{ width: EDGE }} />
        </div>

        {/* The pointer and the ripple of its clicks. */}
        <div ref={ripRef} aria-hidden="true" className="pointer-events-none invisible absolute left-0 top-0 h-0 w-0">
          <span className="absolute -left-[18px] -top-[18px] h-9 w-9 rounded-full border-[1.5px] border-white/70 bg-white/[0.12]" />
        </div>
        <div ref={curRef} aria-hidden="true" className="pointer-events-none invisible absolute left-0 top-0 h-0 w-0 origin-top-left">
          <svg width="22" height="22" viewBox="0 0 18 18" className="absolute -left-[3px] -top-[2.2px] overflow-visible">
            <path d="M2.5 1.8 15 8.6l-5.4 1.3-2.4 5.3z" transform="translate(0.7 1.9)" fill="#000" opacity="0.2" stroke="#000" strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M2.5 1.8 15 8.6l-5.4 1.3-2.4 5.3z" transform="translate(0.35 0.9)" fill="#000" opacity="0.32" />
            <path d="M2.5 1.8 15 8.6l-5.4 1.3-2.4 5.3z" fill="#f7f8f8" stroke="#08090a" strokeWidth="1.1" strokeLinejoin="round" />
          </svg>
        </div>

        {/* The dimmed backdrop behind a lifted card. */}
        <div ref={dimRef} aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_45%,rgb(6_7_9/0.62),rgb(6_7_9/0.86))] opacity-0" />

        {/* The lifted cards, centred above the caption band. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 grid place-items-center" style={{ bottom: kind === "phone" ? 0 : cv.band }}>
          {LIFTS.map((l, i) => (
            <div key={l.id} ref={el => { cardRefs.current[i] = el; }}
              className="invisible relative col-start-1 row-start-1 w-[min(460px,calc(100%-28px))] origin-center text-left opacity-0 lg:w-[540px]">
              <div className="absolute inset-0 rounded-2xl border border-white/[0.12] bg-[linear-gradient(180deg,rgb(30_32_40/0.97),rgb(16_17_21/0.97))] shadow-[0_40px_90px_-30px_rgb(0_0_0/0.9),0_0_0_1px_rgb(110_121_214/0.18),inset_0_1px_0_rgb(255_255_255/0.08)]" />
              <span className="pointer-events-none absolute inset-x-[14%] -top-px h-px bg-[linear-gradient(90deg,transparent,rgb(165_180_252/0.8),rgb(196_181_253/0.6),transparent)]" />
              <div ref={el => { contentRefs.current[i] = el; }} className="relative p-4 opacity-0 sm:p-6">
                {l.scene === scene && <LiftContent key={runKey} id={l.id} />}
              </div>
            </div>
          ))}
        </div>

        {/* The end card. */}
        <div ref={outroRef} className="invisible absolute inset-0 bg-[#08090a] opacity-0" style={{ containerType: "size" }}>
          <div data-outro="glow" aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(48%_42%_at_44%_44%,rgb(99_102_241/0.28),transparent_72%),radial-gradient(40%_36%_at_60%_56%,rgb(139_92_246/0.16),transparent_72%)]" />
          <EndCard linkable={scene === OUTRO} />
        </div>

        <div aria-hidden="true" className={cn("pointer-events-none absolute inset-x-0 bottom-0 hidden h-[120px] bg-[linear-gradient(to_top,rgb(8_9_10/0.88),rgb(8_9_10/0.55)_55%,transparent)] transition-opacity duration-500 sm:block", scene === OUTRO && "opacity-0")} />

        {/* Before it starts (reduced motion): a play button over the still frame. */}
        {still && reduce && (
          <button type="button" onClick={togglePlay} className="absolute inset-0 z-10 flex items-center justify-center bg-black/30 focus-visible:outline-none">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-[#08090a] shadow-xl"><Play size={22} className="ml-0.5" fill="currentColor" /></span>
            <span className="sr-only">Play demo</span>
          </button>
        )}
      </div>
      <div aria-hidden="true" className="h-[84px] border-t border-white/[0.06] sm:hidden" />

      <div className={cn("transition-opacity duration-500", ready ? "opacity-100" : "opacity-0")}>
        {/* Captions, over a soft scrim on larger screens. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-[44px] px-4 text-left sm:bottom-[46px] sm:px-6">
          <AnimatePresence>
            {showCaption && (
              <motion.p key={`${scene}-${runKey}`} className="flex items-baseline gap-3 text-[16px] font-semibold tracking-[-0.02em] text-[#f7f8f8] sm:text-[20px] lg:text-[23px]"
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } }}
                exit={{ opacity: 0, y: -6, transition: { duration: 0.35, ease: "easeIn" } }}>
                <span className="text-[11px] font-medium tabular-nums tracking-[0.08em] text-[#62666d] sm:text-[12px]">{String(scene + 1).padStart(2, "0")}</span>
                {S.caption}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* Player controls: play or pause, chapters, time. */}
        <div className="absolute inset-x-0 bottom-0 flex h-10 items-center gap-2.5 px-4 sm:gap-3 sm:px-5">
          <button type="button" onClick={togglePlay}
            className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/[0.1] text-[#f7f8f8] transition-[opacity,background-color] duration-300 hover:bg-white/[0.18] focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#6e79d6]",
              "opacity-0 group-hover/film:opacity-100 group-focus-within/film:opacity-100 [@media(hover:none)]:opacity-100", (userPaused || still) && "opacity-100")}>
            {userPaused || still
              ? <Play size={11} fill="currentColor" />
              : <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="currentColor"><rect x="2.5" y="2" width="2.4" height="8" rx="0.8" /><rect x="7.1" y="2" width="2.4" height="8" rx="0.8" /></svg>}
            <span className="sr-only">{userPaused || still ? "Play demo" : "Pause demo"}</span>
          </button>
          <div role="group" aria-label="Chapters" className="flex min-w-0 flex-1 items-center gap-1">
            {SCENES.map((s, i) => (
              <button key={s.id} type="button" onClick={() => go(i)} aria-current={i === scene ? "step" : undefined} aria-label={`Chapter ${i + 1}: ${s.chapter}`}
                style={{ flexGrow: s.ms }}
                className="group/ch relative flex h-7 min-w-0 basis-0 items-center rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#6e79d6]">
                <span className="block h-[3px] w-full overflow-hidden rounded-full bg-white/[0.14] transition-[height] duration-200 group-hover/ch:h-[5px]">
                  <span ref={el => { fillRefs.current[i] = el; }} style={{ transform: "scaleX(0)" }} className="block h-full origin-left rounded-full bg-[linear-gradient(90deg,#818cf8,#a78bfa)]" />
                </span>
              </button>
            ))}
          </div>
          <span className={cn("shrink-0 text-[11px] tabular-nums text-[#8a8f98] transition-opacity duration-300",
            still ? "hidden" : "opacity-0 group-hover/film:opacity-100 group-focus-within/film:opacity-100 [@media(hover:none)]:opacity-100", userPaused && "opacity-100")}>
            {fmtTime(STARTS[scene] + local)} / {fmtTime(TOTAL)}
          </span>
        </div>
      </div>
    </div>
  );
}
