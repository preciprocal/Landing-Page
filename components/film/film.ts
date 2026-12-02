// The homepage film: seven scenes on one clock. Times are milliseconds from
// the start of the scene. Every scene follows the same grammar: it opens on a
// calm wide shot of the whole window, pushes in to its subject, plays the
// interaction or the lift-out, pulls back to the wide shot, and hands over to
// the next scene with a click (a sidebar item or a button). Camera and pointer
// targets are `data-cam` names on elements in screens.tsx and in the sidebar
// (`nav-<id>`). The engine (camera, spotlight, pointer, lifts) is the one the
// Sectira homepage film uses.

export type Shot = { at: number; dur: number; target: string | null; fill?: number; max?: number };
export type LiftId = "unemployment" | "h1b" | "ats" | "score";
export type Lift = { id: LiftId; target: string; at: number; hold: number };
/**
 * The pointer arrives at `target` at `at`, having travelled for `move` ms.
 * `ax`, `ay` place it inside the target (0 to 1). `click` is when it presses.
 */
export type Point = { at: number; target: string; move: number; ax?: number; ay?: number; click?: number };
export type Scene = {
  id: string; chapter: string; caption: string | null; ms: number;
  /** When the caption shows and leaves. */
  cap: [number, number];
  shots: Shot[]; lifts: Lift[]; points: Point[];
  /** The click that moves the app to the next screen: the sidebar changes here. */
  navAt?: number;
  /** The pointer leaves the picture here. */
  cursorOut?: number;
};

export const LIFT_IN = 700;
export const LIFT_OUT = 650;

/** What happens on each screen, in scene time. screens.tsx reads these. */
export const CUE = {
  tracker: { press: 1500, added: 1700 },
  resume: { press: 1600, results: 1900 },
  scheduled: { open: 1500, pick: 2100 },
  interview: { speak: [600, 2700, 4700] as number[], press: 7000 },
};

const PUSH = 1000, PULL = 900;

export const SCENES: Scene[] = [
  {
    id: "overview", chapter: "Your OPT clock", caption: "Know exactly how much time you have.", ms: 6800, cap: [900, 5400],
    shots: [
      { at: 900, dur: PUSH, target: "visa", fill: 0.86, max: 1.6 },
      { at: 5400, dur: PULL, target: null },
    ],
    lifts: [{ id: "unemployment", target: "unemp", at: 2500, hold: 1500 }],
    points: [
      { at: 2300, target: "unemp", move: 1000, ax: 0.5, ay: 0.5 },
      { at: 6400, target: "nav-tracker", move: 900, ax: 0.42, ay: 0.55, click: 6500 },
    ],
    navAt: 6500,
  },
  {
    id: "tracker", chapter: "Check the employer", caption: "See if they can hire you on OPT.", ms: 9200, cap: [2000, 7200],
    shots: [
      { at: 2000, dur: PUSH, target: "card", fill: 0.82, max: 1.75 },
      { at: 7200, dur: PULL, target: null },
    ],
    lifts: [{ id: "h1b", target: "h1b", at: 3700, hold: 1900 }],
    points: [
      { at: 1400, target: "addbtn", move: 900, ax: 0.5, ay: 0.55, click: CUE.tracker.press },
      { at: 3450, target: "h1b", move: 900, ax: 0.4, ay: 0.55 },
      { at: 8600, target: "apply", move: 900, ax: 0.5, ay: 0.55, click: 8700 },
    ],
    navAt: 8700,
  },
  {
    id: "resume", chapter: "Tailor your resume", caption: "Tailor your resume to the job.", ms: 8400, cap: [1900, 6600],
    shots: [
      { at: 1900, dur: PUSH, target: "result", fill: 0.86, max: 1.6 },
      { at: 6600, dur: PULL, target: null },
    ],
    lifts: [{ id: "ats", target: "ats", at: 3400, hold: 1700 }],
    points: [
      { at: 1500, target: "tailor", move: 1000, ax: 0.5, ay: 0.55, click: CUE.resume.press },
      { at: 7800, target: "nav-tracker", move: 900, ax: 0.42, ay: 0.55, click: 7900 },
    ],
    navAt: 7900,
  },
  {
    id: "scheduled", chapter: "Track the reply", caption: "Track every reply and interview.", ms: 7000, cap: [900, 5200],
    shots: [
      { at: 900, dur: PUSH, target: "card", fill: 0.82, max: 1.75 },
      { at: 5200, dur: PULL, target: null },
    ],
    lifts: [],
    points: [
      { at: 1400, target: "status", move: 900, ax: 0.5, ay: 0.5, click: CUE.scheduled.open },
      { at: 2000, target: "status", move: 300, ax: 0.5, ay: 0.9, click: CUE.scheduled.pick },
      { at: 6300, target: "practise", move: 1000, ax: 0.5, ay: 0.55, click: 6400 },
    ],
    navAt: 6400,
  },
  {
    id: "interview", chapter: "Practise the interview", caption: "Practise with an AI interview panel.", ms: 8000, cap: [900, 6300],
    shots: [
      { at: 900, dur: PUSH, target: "panel", fill: 0.9, max: 1.4 },
      { at: 3600, dur: 1000, target: "transcript", fill: 0.86, max: 1.6 },
      { at: 6300, dur: PULL, target: null },
    ],
    lifts: [],
    points: [{ at: 6900, target: "end", move: 900, ax: 0.5, ay: 0.55, click: CUE.interview.press }],
    navAt: CUE.interview.press,
  },
  {
    id: "feedback", chapter: "Get your feedback", caption: "Know what to work on before the real one.", ms: 8200, cap: [1000, 6400],
    shots: [
      { at: 1000, dur: PUSH, target: "areas", fill: 0.88, max: 1.6 },
      { at: 6400, dur: PULL, target: null },
    ],
    lifts: [{ id: "score", target: "ring", at: 2900, hold: 1700 }],
    points: [{ at: 2600, target: "ring", move: 1000, ax: 0.5, ay: 0.5 }],
    cursorOut: 7400,
  },
  { id: "outro", chapter: "Preciprocal", caption: null, ms: 6000, cap: [0, 0], shots: [], lifts: [], points: [] },
];

export const OUTRO = SCENES.length - 1;
export const SCREEN_COUNT = OUTRO;
export const STARTS = SCENES.reduce<number[]>((a, s, i) => [...a, i ? a[i - 1] + SCENES[i - 1].ms : 0], []);
export const TOTAL = STARTS[OUTRO] + SCENES[OUTRO].ms;

/** The scene that plays at film time `T`, and how far into it. */
export function locate(T: number) {
  let i = SCENES.length - 1;
  while (i > 0 && T < STARTS[i]) i--;
  return { scene: i, local: T - STARTS[i] };
}

/** Outro beats: the window recedes, the glow blooms, then the logo, headline, buttons and small print rise in. */
export const OUTRO_AWAY = 800;
export const OUTRO_BEATS = { glow: 100, word: 600, head: 1150, cta: 1750, note: 2100 } as const;
export const BEAT_MS = 750;
export const DISSOLVE = 900;
/** The very first play fades in from the dark background. */
export const FADE_IN = 500;

// ── Canvas ──────────────────────────────────────────────────────────────────
// The app window is laid out at one fixed size and scaled to the frame, like a
// video. Phones get a shorter caption band (captions sit under the picture)
// and a closer camera so the subject stays legible.

export type CanvasKind = "wide" | "phone";
export const CANVAS: Record<CanvasKind, { w: number; h: number; band: number; minZoom: number; maxZoom: number }> = {
  wide: { w: 1120, h: 672, band: 84, minZoom: 1, maxZoom: 1.75 },
  phone: { w: 1120, h: 672, band: 0, minZoom: 1, maxZoom: 2.6 },
};
export const canvasFor = (w: number): CanvasKind => (w < 640 ? "phone" : "wide");
// ── Easing ──────────────────────────────────────────────────────────────────

function bezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const err = ((ax * t + bx) * t + cx) * t - x;
      if (Math.abs(err) < 1e-5) break;
      const d = (3 * ax * t + 2 * bx) * t + cx;
      if (Math.abs(d) < 1e-6) break;
      t -= err / d;
    }
    t = Math.min(1, Math.max(0, t));
    return ((ay * t + by) * t + cy) * t;
  };
}
/** Camera and pointer moves: a calm ease in and out. */
export const easeCam = bezier(0.62, 0, 0.18, 1);
/** Cards and beats: quick to leave, soft to land. */
export const easeOut = bezier(0.22, 1, 0.36, 1);
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

// ── Camera ──────────────────────────────────────────────────────────────────
// A camera is an affine map from canvas coordinates: zoom `z`, then offset
// (x, y), both in canvas units. Framing a target scales it to fill part of
// the safe area (the frame above the caption band) and centres it there,
// without ever showing past the edges of the canvas. Along with the camera
// goes the focus: the target's box and how far the shot is pushed in, which
// lights the target and lets the rest of the window fall back into shadow.

export type Cam = { z: number; x: number; y: number };
export type Rect = { x: number; y: number; w: number; h: number };
export type View = { cam: Cam; rect: Rect | null; focus: number };
export const IDENTITY: Cam = { z: 1, x: 0, y: 0 };
const WIDE: View = { cam: IDENTITY, rect: null, focus: 0 };

export function frameRect(r: Rect, kind: CanvasKind, k: number, shot: Shot): Cam {
  const cv = CANVAS[kind];
  const safeH = cv.h - cv.band / k;
  const fill = shot.fill ?? 0.85;
  const max = kind === "phone" ? cv.maxZoom : Math.min(shot.max ?? cv.maxZoom, cv.maxZoom);
  const z = Math.max(cv.minZoom, Math.min(max, (fill * cv.w) / r.w, (fill * safeH) / r.h));
  const x = cv.w / 2 - z * (r.x + r.w / 2);
  const y = safeH / 2 - z * (r.y + r.h / 2);
  return { z, x: Math.min(0, Math.max(cv.w - z * cv.w, x)), y: Math.min(0, Math.max(cv.h - z * cv.h, y)) };
}
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const mixCam = (a: Cam, b: Cam, p: number): Cam => ({ z: lerp(a.z, b.z, p), x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p) });
const mixRect = (a: Rect, b: Rect, p: number): Rect => ({ x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p), w: lerp(a.w, b.w, p), h: lerp(a.h, b.h, p) });

/** Where the camera is `local` ms into a scene. `frame` turns a shot into a camera and its target's box (null if missing). */
export function viewAt(scene: Scene, local: number, frame: (s: Shot) => { cam: Cam; rect: Rect } | null): View {
  let v = WIDE;
  for (const s of scene.shots) {
    if (local < s.at) break;
    const to: View | null = s.target ? (() => { const f = frame(s); return f && { ...f, focus: 1 }; })() : { cam: IDENTITY, rect: v.rect, focus: 0 };
    if (!to) continue;
    const p = easeCam(clamp01((local - s.at) / s.dur));
    v = {
      cam: mixCam(v.cam, to.cam, p),
      rect: v.rect && to.rect ? mixRect(v.rect, to.rect, p) : to.rect ?? v.rect,
      focus: lerp(v.focus, to.focus, p),
    };
  }
  return v;
}

/**
 * How far a lift is along: `fly` 0 at the source to 1 at the centre, `shell`
 * for the card's surface, `content` for its text. On the way back the text
 * goes first and the surface melts into the row it came from, so the two
 * never show at once.
 */
export function liftAt(l: Lift, local: number) {
  const u = local - l.at;
  const end = LIFT_IN + l.hold + LIFT_OUT;
  if (u < 0 || u > end) return null;
  if (u < LIFT_IN) {
    const lin = u / LIFT_IN;
    return { fly: easeOut(lin), shell: clamp01(lin / 0.22), content: clamp01((lin - 0.2) / 0.4), hold: 0 };
  }
  if (u < LIFT_IN + l.hold) return { fly: 1, shell: 1, content: 1, hold: (u - LIFT_IN) / l.hold };
  const lin = (u - LIFT_IN - l.hold) / LIFT_OUT;
  return { fly: 1 - easeCam(lin), shell: 1 - clamp01((lin - 0.08) / 0.34), content: 1 - clamp01(lin / 0.2), hold: 1 };
}

// ── Pointer ─────────────────────────────────────────────────────────────────
// All the points of the film in film time. Between two points the pointer
// travels on a gentle curve; when a target is missing (the sidebar on
// phones) it fades out on the way there and back in on the way to the next.

export const POINTS = SCENES.flatMap((s, scene) => s.points.map(p => ({ ...p, scene, T: STARTS[scene] + p.at, C: p.click === undefined ? null : STARTS[scene] + p.click })));
export const CURSOR_IN = STARTS[0] + 900;
export const CURSOR_OUT = STARTS[OUTRO - 1] + (SCENES[OUTRO - 1].cursorOut ?? SCENES[OUTRO - 1].ms);

export type XY = { x: number; y: number };

/** Where the pointer is at film time `T`, how visible, and how far into a press (0 to 1) and its ripple. */
export function pointerAt(T: number, pos: (i: number) => XY | null, entry: XY) {
  if (T < CURSOR_IN - 400 || T > CURSOR_OUT + 400) return null;
  let i = POINTS.length - 1;
  while (i >= 0 && POINTS[i].T > T) i--;
  // The last point that was reached, and the one it is heading to.
  let lastPos = entry, lastShown = false;
  for (let j = 0; j <= i; j++) { const p = pos(j); if (p) { lastPos = p; lastShown = true; } else lastShown = false; }
  const next = POINTS[i + 1];
  let at = lastPos, show = i < 0 ? 1 : lastShown ? 1 : 0;
  if (next) {
    const np = pos(i + 1);
    const start = next.T - next.move;
    if (T > start) {
      const lin = clamp01((T - start) / next.move);
      const p = easeCam(lin);
      if (np) {
        // A quadratic curve that bows a little to one side, like a hand moving a mouse.
        const dx = np.x - lastPos.x, dy = np.y - lastPos.y, d = Math.hypot(dx, dy) || 1;
        const bow = Math.min(60, d * 0.18);
        const cx = (lastPos.x + np.x) / 2 + (dy / d) * bow, cy = (lastPos.y + np.y) / 2 - (dx / d) * bow;
        const q = 1 - p;
        at = { x: q * q * lastPos.x + 2 * q * p * cx + p * p * np.x, y: q * q * lastPos.y + 2 * q * p * cy + p * p * np.y };
        if (!lastShown && i >= 0) show = clamp01(lin / 0.35);
      } else if (lastShown) show = 1 - clamp01(lin / 0.5);
    }
  }
  // Fade in at the start, out at the end.
  show = Math.min(show, clamp01((T - (CURSOR_IN - 400)) / 400));
  if (T > CURSOR_OUT) show = Math.min(show, 1 - clamp01((T - CURSOR_OUT) / 350));
  // Press and ripple around the nearest click.
  let press = 0, ripple: { x: number; y: number; p: number } | null = null;
  for (let j = 0; j < POINTS.length; j++) {
    const c = POINTS[j].C;
    if (c === null) continue;
    const u = T - c;
    if (u > -90 && u < 260) press = Math.max(press, u < 0 ? 1 + u / 90 : u < 80 ? 1 : 1 - (u - 80) / 180);
    if (u >= 0 && u < 620) { const p = pos(j); if (p) ripple = { ...p, p: u / 620 }; }
  }
  return { ...at, show, press, ripple };
}
