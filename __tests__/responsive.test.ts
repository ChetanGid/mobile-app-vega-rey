/**
 * Layout math for every size the app actually ships to.
 *
 * These exist because the screens previously hard-coded their dimensions at
 * one device size. The browser hid the damage (wide viewport, font scale 1),
 * so the regressions only ever showed up on a phone.
 */
import {
  computeResponsive,
  MAX_CONTENT_WIDTH,
  MAX_FONT_SCALE,
  TAB_BAR_HEIGHT,
  type ViewportInput,
} from '@/theme/responsive';

/** Logical (dp) sizes, not pixels. */
const DEVICES = {
  splitScreen: { width: 280, height: 740 },
  iphoneSE: { width: 320, height: 568 },
  galaxyS8: { width: 360, height: 740 },
  iphone14: { width: 390, height: 844 },
  iphone14ProMax: { width: 430, height: 932 },
  pixelLandscape: { width: 915, height: 412 },
  ipad: { width: 820, height: 1180 },
} as const;

function at(size: { width: number; height: number }, over: Partial<ViewportInput> = {}) {
  return computeResponsive({ fontScale: 1, insetBottom: 0, ...size, ...over });
}

describe('computeResponsive', () => {
  it('classifies each device by width', () => {
    expect(at(DEVICES.splitScreen).widthClass).toBe('compact');
    expect(at(DEVICES.iphoneSE).widthClass).toBe('compact');
    expect(at(DEVICES.galaxyS8).widthClass).toBe('regular');
    expect(at(DEVICES.iphone14).widthClass).toBe('regular');
    expect(at(DEVICES.iphone14ProMax).widthClass).toBe('wide');
    expect(at(DEVICES.ipad).widthClass).toBe('expanded');
  });

  it('spends less on the gutter the narrower the screen gets', () => {
    const smallest = at(DEVICES.iphoneSE).gutter;
    const gutters = [
      smallest,
      at(DEVICES.iphone14).gutter,
      at(DEVICES.iphone14ProMax).gutter,
      at(DEVICES.ipad).gutter,
    ];
    const largest = gutters[gutters.length - 1] ?? smallest;

    // Monotonically non-decreasing: narrow screens keep space for content.
    expect(gutters).toEqual([...gutters].sort((a, b) => a - b));
    expect(smallest).toBeLessThan(largest);
  });

  describe('the tab bar overlap bug', () => {
    // The regression: screens used `paddingBottom: 40` while the tab bar was
    // 62dp tall, so the last card could never be scrolled clear of the tabs.
    it('always leaves more bottom padding than the tab bar occupies', () => {
      for (const size of Object.values(DEVICES)) {
        for (const insetBottom of [0, 16, 34, 48]) {
          const r = at(size, { insetBottom });
          expect(r.scrollBottom).toBeGreaterThan(r.tabBarHeight);
        }
      }
    });

    it('grows the tab bar by the system inset rather than overlapping it', () => {
      expect(at(DEVICES.iphone14, { insetBottom: 34 }).tabBarHeight).toBe(TAB_BAR_HEIGHT + 34);
      expect(at(DEVICES.galaxyS8, { insetBottom: 0 }).tabBarHeight).toBe(TAB_BAR_HEIGHT);
    });
  });

  describe('the progress ring', () => {
    it('scales with the shortest edge and stays within bounds', () => {
      for (const size of Object.values(DEVICES)) {
        const r = at(size);
        expect(r.ringSize).toBeGreaterThanOrEqual(92);
        expect(r.ringSize).toBeLessThanOrEqual(140);
        expect(r.ringStroke).toBeLessThan(r.ringSize / 2);
      }
    });

    it('does not change size when the device rotates', () => {
      const portrait = at({ width: 390, height: 844 });
      const landscape = at({ width: 844, height: 390 });
      expect(landscape.ringSize).toBe(portrait.ringSize);
    });

    it('is smaller on a small phone than on a large one', () => {
      expect(at(DEVICES.iphoneSE).ringSize).toBeLessThan(at(DEVICES.iphone14ProMax).ringSize);
    });
  });

  it('never leaves the hero stats both side-by-side and cramped', () => {
    // The invariant the old fixed 124dp ring broke: either there is room for a
    // readable stats column, or the ring stacks above it.
    for (let width = 240; width <= 1024; width += 4) {
      const r = at({ width, height: 800 });
      const statsWidth = r.contentWidth - r.cardPadding * 2 - r.ringSize - r.gap * 2;
      expect(r.heroStacked || statsWidth >= 128).toBe(true);
    }
  });

  it('stacks the hero only on genuinely narrow viewports', () => {
    expect(at(DEVICES.splitScreen).heroStacked).toBe(true);
    expect(at(DEVICES.iphone14).heroStacked).toBe(false);
    expect(at(DEVICES.ipad).heroStacked).toBe(false);
  });

  describe('content measure', () => {
    it('caps and centres past tablet width', () => {
      expect(at(DEVICES.ipad).maxWidth).toBe(MAX_CONTENT_WIDTH);
      expect(at(DEVICES.pixelLandscape).maxWidth).toBe(MAX_CONTENT_WIDTH);
    });

    it('leaves phone widths uncapped', () => {
      expect(at(DEVICES.iphone14).maxWidth).toBeUndefined();
      expect(at(DEVICES.iphone14ProMax).maxWidth).toBeUndefined();
    });

    it('keeps content width positive and inside the viewport everywhere', () => {
      for (let width = 240; width <= 1400; width += 7) {
        const r = at({ width, height: 800 });
        expect(r.contentWidth).toBeGreaterThan(0);
        expect(r.contentWidth).toBeLessThanOrEqual(width);
      }
    });
  });

  describe('columns', () => {
    it('uses one column on every phone in portrait', () => {
      expect(at(DEVICES.iphoneSE).columns).toBe(1);
      expect(at(DEVICES.iphone14).columns).toBe(1);
      expect(at(DEVICES.iphone14ProMax).columns).toBe(1);
    });

    it('uses two on a tablet and on a wide landscape phone', () => {
      expect(at(DEVICES.ipad).columns).toBe(2);
      expect(at(DEVICES.pixelLandscape).columns).toBe(2);
    });
  });

  describe('font scale', () => {
    it('grows tap targets with the user font size', () => {
      const normal = at(DEVICES.iphone14, { fontScale: 1 }).controlHeight;
      const large = at(DEVICES.iphone14, { fontScale: 1.3 }).controlHeight;
      expect(large).toBeGreaterThan(normal);
    });

    it('caps the growth so a layout cannot be destroyed by accessibility text', () => {
      const capped = at(DEVICES.iphone14, { fontScale: MAX_FONT_SCALE }).controlHeight;
      expect(at(DEVICES.iphone14, { fontScale: 2 }).controlHeight).toBe(capped);
      expect(at(DEVICES.iphone14, { fontScale: 3.5 }).controlHeight).toBe(capped);
    });

    it('never shrinks a tap target below the 44dp minimum', () => {
      for (const fontScale of [0.5, 0.85, 1, 1.3, 2]) {
        expect(at(DEVICES.iphoneSE, { fontScale }).controlHeight).toBeGreaterThanOrEqual(44);
      }
    });
  });

  it('tightens vertical rhythm on short viewports', () => {
    const tall = at({ width: 390, height: 844 });
    const short = at({ width: 390, height: 600 });
    expect(short.isShort).toBe(true);
    expect(tall.isShort).toBe(false);
    expect(short.sectionGap).toBeLessThan(tall.sectionGap);
  });

  it('reports landscape from the live dimensions, not the launch orientation', () => {
    expect(at({ width: 844, height: 390 }).isLandscape).toBe(true);
    expect(at({ width: 390, height: 844 }).isLandscape).toBe(false);
  });
});
