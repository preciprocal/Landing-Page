"use client";
// The product film player: plays a FilmDef (types.ts) like a launch video.
// Every scene opens on a calm wide shot, pushes in to its subject while the
// rest of the window falls into shadow, plays its moment, and pulls back out.
// A pointer moves on soft curves and clicks through the app. Key figures lift
// out into a larger card, hold, and melt back into their row. It ends on an
// end card that dissolves into the first wide shot as the film loops.
//
// One requestAnimationFrame loop is the clock. Every frame it writes the
// camera, spotlight, pointer, lifted cards and end card straight to the DOM as
// transforms and opacity; React only hears about it ten times a second. It
// runs only while the film is on screen, the tab is visible and nobody pressed
// pause. With reduced motion it waits for Play.
//
// mode "player" shows captions, chapters, time and a pause button; "video"
// plays on its own like a muted autoplay video, with captions and a progress
// line but nothing to click.
//
// The engine is the Sectira homepage film's (Desktop/Sectira,
// components/marketing/fx/HeroDemo.tsx), made generic.
import { AnimatePresence, motion, useInView } from "framer-motion";
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Play } from "lucide-react";
import { cn } from "@/lib/utils";
const DISPLAY_FONT = "[font-family:var(--font-satoshi),var(--font-inter),system-ui,sans-serif]";
import { useSafeReducedMotion } from "@/components/page/useSafeReducedMotion";
import { EndCard } from "./cards";
import { FilmUserContext, Sidebar, TopBar, USER, type NavKey } from "./app-ui";
import { satoshi } from "./fonts";
import type { FilmDef, Frame } from "./types";
import {
  BEAT_MS, CANVAS, DISSOLVE, FADE_IN, IDENTITY, OUTRO_AWAY, OUTRO_BEATS,
  canvasFor, clamp01, createTimeline, easeCam, easeOut, frameRect, liftAt, pointerAt, viewAt, type CanvasKind, type Rect, type Shot, type View,
} from "./engine";

const EASE = [0.21, 0.47, 0.32, 0.98] as const;

const QUANTUM = 100;
const SPOT_FADE = 48;
const EDGE = 56;

type Coarse = { scene: number; q: number; loop: number; dissolve: boolean };
type Env = { kind: CanvasKind; k: number; w: number; h: number; still: boolean; stillScene: number };

const fmtTime = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`;
const px = (n: number) => `${n.toFixed(2)}px`;

const MemoSidebar = memo(Sidebar);
const MemoTopBar = memo(TopBar);

/** Lays a screen out in its frame: inside the app's sidebar and top bar, or on its own. */
function Framed({ frame, nav, children }: { frame: Frame; nav: NavKey; children: React.ReactNode }) {
  if (frame === "bare") return <div className="h-full w-full">{children}</div>;
  return (
    <div className="flex h-full w-full">
      <MemoSidebar active={nav} />
      <div className="flex min-w-0 flex-1 flex-col bg-[#0f1011]">
        <MemoTopBar />
        <div className={cn("relative min-h-0 flex-1 overflow-hidden", frame === "app" && "p-6")}>{children}</div>
      </div>
    </div>
  );
}

export default function Film({ film, mode = "player" }: { film: FilmDef; mode?: "player" | "video" }) {
  const tl = useMemo(() => createTimeline(film.scenes), [film]);
  const { scenes: SCENES, outro: OUTRO, screenCount: SCREEN_COUNT, starts: STARTS, total: TOTAL, locate } = tl;
  const LIFTS = useMemo(() => SCENES.flatMap((s, scene) => s.lifts.map(l => ({ ...l, scene }))), [SCENES]);
  const STILL_COARSE: Coarse = { scene: film.still, q: 0, loop: 0, dissolve: false };
  const video = mode === "video";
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
  const [stillScene] = useState(film.still);

  const live = started;
  const still = !live;
  const running = live && inView && !tabHidden && !userPaused;
  const scene = still ? stillScene : coarse.scene;
  const local = still ? 0 : coarse.q;
  const S = SCENES[scene];
  const screen = Math.min(scene, SCREEN_COUNT - 1);
  const step = film.screens[screen];
  const kind: CanvasKind = dims ? canvasFor(dims.w) : "wide";
  const cv = CANVAS[kind];

  const start = useCallback((T = 0) => {
    setStarted(true);
    setSeek(s => ({ T, run: s.run + 1 }));
    setCoarse({ scene: locate(T).scene, q: 0, loop: 0, dissolve: false });
  }, [locate]);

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
    const el = sizeRefs.current[Math.min(sceneIdx, SCREEN_COUNT - 1)]?.querySelector<HTMLElement>(sel);
    let r: Rect | null = null;
    if (el && canvas) {
      let x = 0, y = 0, n: HTMLElement | null = el;
      while (n && n !== canvas) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent as HTMLElement | null; }
      if (n === canvas && el.offsetWidth) r = { x, y, w: el.offsetWidth, h: el.offsetHeight };
    }
    rects.current.set(key, r);
    return r;
  }, [SCREEN_COUNT]);

  /** Draws the frame at film time T. */
  const paint = useCallback((T: number) => {
    const POINTS = tl.points;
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
      const ptr = env.still ? null : pointerAt(tl, T, i => {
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
  }, [rectOf, tl, SCENES, LIFTS, OUTRO, locate]);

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
  }, [seek, locate]);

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
  }, [running, paint, TOTAL, locate]);

  const go = (i: number) => {
    if (still) { start(STARTS[i]); return; }
    setSeek(s => ({ T: STARTS[i], run: s.run + 1 }));
    setCoarse(c => ({ ...c, scene: i, q: 0, dissolve: false }));
  };

  const togglePlay = () => {
    if (still) { start(0); setUserPaused(false); return; }
    setUserPaused(p => !p);
  };

  const Screen = step.Screen;
  const frameOf = (i: number): Frame => film.screens[i].frame ?? "app";
  // Screens marked "continues" share the previous screen's key, so the page does not fade out and back.
  let group = screen;
  while (group > 0 && film.screens[group].continues) group--;
  const t = still || screen !== scene ? Number.POSITIVE_INFINITY : local;
  // The sidebar follows the pointer's click, a moment before the next screen comes in.
  const next = film.screens[screen + 1];
  const nav: NavKey = !still && S.navAt !== undefined && local >= S.navAt && next ? next.nav : step.nav;
  const caption = still ? S.captions[S.captions.length - 1] : S.captions.find(c => local >= c.from && local < c.to);
  const runKey = `${seek.run}-${coarse.loop}`;
  const ready = !!dims;

  // The hidden, finished copies of every screen. They are what the camera measures.
  const sizing = useMemo(() => film.screens.map(({ Screen: Sc, nav: n, frame }, i) => (
    <div key={i} ref={el => { sizeRefs.current[i] = el; }} aria-hidden="true" className="invisible absolute inset-0">
      <Framed frame={frame ?? "app"} nav={n}><Sc t={Number.POSITIVE_INFINITY} live={false} /></Framed>
    </div>
  )), [film]);

  return (
    <FilmUserContext.Provider value={film.user ?? USER}>
    <div ref={rootRef} role="region" aria-roledescription="animated demo"
      aria-label={film.label}
      className={cn("group/film relative w-full bg-[#0b0c0e] font-sans", satoshi.variable)}>
      <div ref={viewRef} className={cn("relative aspect-[5/3] overflow-hidden transition-opacity duration-500", ready ? "opacity-100" : "opacity-0")}>
        {/* The app window, at canvas size, moved by the camera. */}
        <div ref={canvasRef} aria-hidden="true" style={{ width: cv.w, height: cv.h }}
          className="absolute left-0 top-0 origin-top-left select-none overflow-hidden bg-[#08090a] text-left">
          {sizing}
          {frameOf(screen) === "bare" ? (
            <AnimatePresence initial={false} mode="wait">
              <motion.div key={`${group}-${seek.run}`} className="absolute inset-0"
                initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.5, ease: EASE } }} exit={{ opacity: 0, transition: { duration: 0.22, ease: "easeIn" } }}>
                <Screen t={t} live={live} />
              </motion.div>
            </AnimatePresence>
          ) : (
            <div className="absolute inset-0">
              <Framed frame={frameOf(screen)} nav={nav}>
                {/* One screen leaves before the next comes in, so their text never overlaps. */}
                <AnimatePresence initial={false} mode="wait">
                  <motion.div key={`${group}-${seek.run}`} className="h-full"
                    initial={{ opacity: 0, scale: 0.99 }} animate={{ opacity: 1, scale: 1, transition: { duration: 0.5, ease: EASE } }}
                    exit={{ opacity: 0, transition: { duration: 0.22, ease: "easeIn" } }}>
                    <Screen t={t} live={live} />
                  </motion.div>
                </AnimatePresence>
              </Framed>
            </div>
          )}
        </div>

        {/* The spotlight on the subject of a close-up. */}
        <div ref={spotRef} aria-hidden="true" className="pointer-events-none invisible absolute inset-0 opacity-0 [&>div]:will-change-transform">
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
        <div ref={ripRef} aria-hidden="true" className="pointer-events-none invisible absolute left-0 top-0 h-0 w-0 will-change-transform">
          <span className="absolute -left-[18px] -top-[18px] h-9 w-9 rounded-full border-[1.5px] border-white/70 bg-white/[0.12]" />
        </div>
        <div ref={curRef} aria-hidden="true" className="pointer-events-none invisible absolute left-0 top-0 h-0 w-0 origin-top-left will-change-transform">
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
                {l.scene === scene && <div key={runKey}>{film.lift(l.id)}</div>}
              </div>
            </div>
          ))}
        </div>

        {/* The end card. */}
        <div ref={outroRef} className="invisible absolute inset-0 bg-[#08090a] opacity-0" style={{ containerType: "size" }}>
          <div data-outro="glow" aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(48%_42%_at_44%_44%,rgb(99_102_241/0.28),transparent_72%),radial-gradient(40%_36%_at_60%_56%,rgb(139_92_246/0.16),transparent_72%)]" />
          <EndCard linkable={scene === OUTRO && !video} headline={film.end.headline} note={film.end.note} />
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
            {caption && (
              <motion.p key={`${scene}-${caption.from}-${runKey}`} className={cn("flex items-baseline gap-3 text-[16px] font-semibold tracking-[-0.02em] sm:text-[20px] lg:text-[23px]", DISPLAY_FONT,
                caption.tone === "pain" ? "text-[#f3d9d9]" : "text-[#f7f8f8]")}
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } }}
                exit={{ opacity: 0, y: -6, transition: { duration: 0.35, ease: "easeIn" } }}>
                <span className={cn("relative top-[-0.12em] h-2 w-2 shrink-0 self-center rounded-full", caption.tone === "pain" ? "bg-[#eb5757]" : "bg-[#6e79d6]")} />
                {caption.text}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {video ? (
          <div aria-hidden="true" className="absolute inset-x-0 bottom-0 flex h-10 items-center gap-1 px-4 sm:px-5">
            {SCENES.map((sc, i) => (
              <span key={sc.id} style={{ flexGrow: sc.ms }} className="block h-[2px] min-w-0 basis-0 overflow-hidden rounded-full bg-white/[0.12]">
                <span ref={el => { fillRefs.current[i] = el; }} style={{ transform: "scaleX(0)" }} className="block h-full origin-left rounded-full bg-[linear-gradient(90deg,#818cf8,#a78bfa)]" />
              </span>
            ))}
          </div>
        ) : (
          <>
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
          </>
        )}
      </div>
    </div>
    </FilmUserContext.Provider>
  );
}
