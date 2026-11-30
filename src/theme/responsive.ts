/**
 * Size-class driven layout values.
 *
 * Why this exists: every screen used to hard-code its dimensions (gutter 20,
 * ring 124, tile 112, button height 48). Those were tuned on one ~390dp
 * device, so a 320-360dp phone cramped or clipped them and a tablet or
 * landscape window left them stranded in a single narrow column. A browser
 * window hid the problem entirely, because it is wide and its font scale is 1.
 *
 * Everything here derives from the LIVE window, so it also tracks rotation and
 * split-screen, not just the size the app launched at.
 *
 * Rules of thumb used below:
 *  - Horizontal space is spent on the gutter first, content second.
 *  - Vertical rhythm tightens on short screens, where scroll cost is highest.
 *  - Tap targets never shrink below 44dp, and GROW with the user's font scale
 *    so a large-text device does not clip its own labels.
 *  - Content is capped and centred past tablet width; a 1000dp-wide line of
 *    body text is unreadable.
 */
import { useContext, useMemo } from 'react';
import { useWindowDimensions } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

/** Tab bar height EXCLUDING the system inset underneath it. */
export const TAB_BAR_HEIGHT = 58;

/**
 * Cap on the OS font scale. Android's largest accessibility setting is ~1.5x,
 * which turns a 34px display number into 51px and overflows any card. Honouring
 * scaling up to 1.3x keeps the app legible without destroying the layout.
 */
export const MAX_FONT_SCALE = 1.3;

/** Readable measure for body copy; past this, content centres instead. */
export const MAX_CONTENT_WIDTH = 620;

function clamp(min: number, value: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Phone-narrow → phone → large phone → tablet/desktop. */
export type WidthClass = 'compact' | 'regular' | 'wide' | 'expanded';

export type Responsive = {
  width: number;
  height: number;
  widthClass: WidthClass;
  /** Short viewport (small phone, or landscape) — tighten vertical rhythm. */
  isShort: boolean;
  isLandscape: boolean;
  /** Page edge padding. */
  gutter: number;
  /** Gap between items inside a group. */
  gap: number;
  /** Gap between major sections of a screen. */
  sectionGap: number;
  /** Inner padding for cards. */
  cardPadding: number;
  /** Minimum height for buttons and list rows, scaled by font size. */
  controlHeight: number;
  /** Width available to content after gutters and the content-width cap. */
  contentWidth: number;
  /** Non-null only past tablet width, where content should centre. */
  maxWidth?: number;
  ringSize: number;
  ringStroke: number;
  /** Category tile width, sized so a partial tile hints at scrollability. */
  tileWidth: number;
  /** Task list columns. */
  columns: number;
  /** True when the hero ring must sit above the stats rather than beside. */
  heroStacked: boolean;
  /** Bottom padding a tabbed screen's scroll content needs. */
  scrollBottom: number;
  /** Full tab bar height, system inset included. */
  tabBarHeight: number;
  insetBottom: number;
};

/** Inputs the layout math needs. Separated so it can be tested without a renderer. */
export type ViewportInput = {
  width: number;
  height: number;
  fontScale: number;
  insetBottom: number;
};

/**
 * Pure layout computation. Exported for tests — screens use `useResponsive`.
 */
export function computeResponsive({
  width,
  height,
  fontScale,
  insetBottom,
}: ViewportInput): Responsive {
  const isLandscape = width > height;
  const shortest = Math.min(width, height);

  const widthClass: WidthClass =
    width < 360 ? 'compact' : width < 414 ? 'regular' : width < 768 ? 'wide' : 'expanded';

  // Landscape phones are short in the dimension that matters for scrolling.
  const isShort = height < 700;

  const gutter =
    widthClass === 'compact' ? 14 : widthClass === 'regular' ? 18 : widthClass === 'wide' ? 22 : 28;
  const gap = widthClass === 'compact' ? 8 : 12;
  const sectionGap = isShort ? 16 : widthClass === 'compact' ? 18 : 24;
  const cardPadding = widthClass === 'compact' ? 14 : widthClass === 'expanded' ? 22 : 18;

  // Tap targets track font scale (capped) so big-text users keep their labels.
  const controlHeight = Math.round(46 * clamp(1, fontScale, MAX_FONT_SCALE));

  const maxWidth = width > MAX_CONTENT_WIDTH + gutter * 2 ? MAX_CONTENT_WIDTH : undefined;
  const contentWidth = (maxWidth ?? width) - gutter * 2;

  // Proportional to the SHORTEST edge, so rotating does not blow it up.
  const ringSize = clamp(92, Math.round(shortest * 0.3), 140);
  const ringStroke = clamp(8, Math.round(ringSize * 0.09), 13);

  // 2.6 tiles across: the cut-off third tile is the scroll affordance.
  const tileWidth = clamp(100, Math.round(contentWidth / 2.6), 150);

  const columns = widthClass === 'expanded' || (isLandscape && width >= 700) ? 2 : 1;

  // Stack the hero when the stats column would be too narrow to read.
  const statsWidth = contentWidth - cardPadding * 2 - ringSize - gap * 2;
  const heroStacked = statsWidth < 128;

  const tabBarHeight = TAB_BAR_HEIGHT + insetBottom;

  return {
    width,
    height,
    widthClass,
    isShort,
    isLandscape,
    gutter,
    gap,
    sectionGap,
    cardPadding,
    controlHeight,
    contentWidth,
    maxWidth,
    ringSize,
    ringStroke,
    tileWidth,
    columns,
    heroStacked,
    tabBarHeight,
    scrollBottom: tabBarHeight + sectionGap,
    insetBottom,
  };
}

export function useResponsive(): Responsive {
  const { width, height, fontScale } = useWindowDimensions();
  /**
   * Read the context directly instead of useSafeAreaInsets(): that hook THROWS
   * when no SafeAreaProvider is mounted. This hook is called by low-level
   * primitives like Button, which unit tests render bare, and a missing
   * provider should degrade to zero insets rather than crash a screen.
   */
  const insets = useContext(SafeAreaInsetsContext);
  const insetBottom = insets?.bottom ?? 0;

  return useMemo(
    () => computeResponsive({ width, height, fontScale, insetBottom }),
    [width, height, fontScale, insetBottom],
  );
}
