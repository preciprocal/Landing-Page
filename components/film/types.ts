// What a product film is: its scenes (engine.ts), one screen per scene, how
// each screen is framed, the lifted cards and the end card.
import type { ComponentType, ReactNode } from "react";
import type { Scene } from "./engine";
import type { FilmUser, NavKey } from "./app-ui";

/** What every screen receives: time since its scene started, and whether it plays or shows its finished state. */
export type ScreenProps = { t: number; live: boolean };

/**
 * How a screen sits in the window: "app" inside the sidebar and top bar with
 * the main area's padding, "flush" inside them with no padding (pages that
 * fill the main area edge to edge), "bare" with no app chrome (the full-screen
 * interview, a browser window for the extension).
 */
export type Frame = "app" | "flush" | "bare";

export type FilmDef = {
  id: string;
  /** Read by assistive tech in place of the picture. */
  label: string;
  scenes: Scene[];
  screens: { Screen: ComponentType<ScreenProps>; nav: NavKey; frame?: Frame; title?: string;
    /** The same page as the screen before it: no fade between them. */
    continues?: boolean }[];
  /** The scene shown before the film starts and with reduced motion. */
  still: number;
  /** What each lifted card says, by lift id. */
  lift: (id: string) => ReactNode;
  end: { headline: ReactNode; note: string };
  /** Who is signed in, shown in the sidebar and top bar. Defaults to Aisha. */
  user?: FilmUser;
};
