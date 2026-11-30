/**
 * Decorative mesh background for the auth screens (login, register).
 *
 * Four soft amber blooms pushed to the edges of the frame. The centre is left
 * nearly untinted on purpose: the form's muted caption text (#78716C) sits
 * there, and it only clears 4.5:1 while the background stays very light.
 *
 * Why SVG and not an image file: a raster would need @2x/@3x copies, add to
 * the bundle, and could not stretch to an arbitrary screen height. These are
 * four <Ellipse>es filled with radial gradients. react-native-svg 15.16.0 is
 * the exact version Expo's SDK 58 docs recommend and it is bundled with Expo
 * Go, so this adds no dependency and needs no development build.
 *
 * Sizing: the artwork is authored in a fixed 390x844 viewBox and stretched
 * over the real screen with preserveAspectRatio="xMidYMid slice", which COVERS
 * the viewport. The library's default is "xMidYMid meet", which would letterbox
 * the artwork and leave bare canvas at the edges on any screen that is not
 * 390x844. The viewBox itself is not optional — Expo's SDK 58 svg page warns
 * "Be sure not to remove the viewbox for best results on Android."
 *
 * Purely decorative, so it is inert: pointerEvents="none" keeps it from
 * swallowing a tap meant for a field underneath, and it is hidden from both
 * screen readers.
 */
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, Ellipse, RadialGradient, Rect, Stop } from 'react-native-svg';
import { colors } from '@/theme';

/** Authoring frame. Any real screen size is covered by slicing this. */
const FRAME = { width: 390, height: 844 } as const;

/**
 * Decorative-only tint. Amber and clay come from the theme; this gold does
 * not, because it is not a UI colour — nothing but this background uses it.
 */
const GOLD = '#A16207';

/** Radial fades, referenced by id from the blooms below. */
const GRADIENTS = [
  { id: 'authAmber', color: colors.primary, peak: 0.24, mid: 0.08 },
  { id: 'authClay', color: colors.primaryStrong, peak: 0.18, mid: 0.06 },
  { id: 'authGold', color: GOLD, peak: 0.14, mid: 0.05 },
] as const;

/**
 * Centres and radii in FRAME units. Several sit partly outside the frame so
 * the blooms bleed off the edges instead of reading as circles on a page.
 */
const BLOOMS = [
  { id: 'topRight', fill: 'authAmber', cx: 330, cy: 80, rx: 270, ry: 250 },
  { id: 'bottomLeft', fill: 'authClay', cx: 30, cy: 770, rx: 290, ry: 270 },
  { id: 'midRight', fill: 'authGold', cx: 400, cy: 520, rx: 210, ry: 230 },
  { id: 'midLeft', fill: 'authGold', cx: -20, cy: 200, rx: 180, ry: 200 },
] as const;

export function AuthBackground() {
  return (
    <View
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Svg
        width="100%"
        height="100%"
        viewBox={`0 0 ${FRAME.width} ${FRAME.height}`}
        preserveAspectRatio="xMidYMid slice"
      >
        <Defs>
          {GRADIENTS.map((gradient) => (
            // cx/cy/r are percentages of each shape's own bounding box, so one
            // gradient can serve blooms of different sizes.
            <RadialGradient key={gradient.id} id={gradient.id} cx="50%" cy="50%" r="50%">
              <Stop offset="0%" stopColor={gradient.color} stopOpacity={gradient.peak} />
              <Stop offset="60%" stopColor={gradient.color} stopOpacity={gradient.mid} />
              <Stop offset="100%" stopColor={gradient.color} stopOpacity={0} />
            </RadialGradient>
          ))}
        </Defs>

        {/* Painted inside the SVG rather than on a parent View so the base
            colour is sliced with the artwork and can never peek out. */}
        <Rect width={FRAME.width} height={FRAME.height} fill={colors.canvasSoft} />

        {BLOOMS.map((bloom) => (
          <Ellipse
            key={bloom.id}
            cx={bloom.cx}
            cy={bloom.cy}
            rx={bloom.rx}
            ry={bloom.ry}
            fill={`url(#${bloom.fill})`}
          />
        ))}
      </Svg>
    </View>
  );
}
