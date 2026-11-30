/**
 * Tab bar icons drawn as inline SVG paths.
 *
 * Deliberately NOT @expo/vector-icons: that package is outside SDK 58's
 * managed module set, and loading its .ttf goes through expo-asset's
 * AssetRegistry, which throws
 *   "Cannot read property 'getAssetByID' of undefined"
 * on every Icon mount. react-native-svg ships with Expo Go at a matching
 * version and needs no font or asset loading, so these are safe and sharp.
 */
import Svg, { Circle, Path, Rect } from 'react-native-svg';

export type TabIconName = 'today' | 'tasks' | 'team' | 'more';

type Props = {
  name: TabIconName;
  color: string;
  size?: number;
  focused?: boolean;
};

export function TabBarIcon({ name, color, size = 24, focused = false }: Props) {
  // Thicker stroke when active reads as "filled" without a second icon set.
  const sw = focused ? 2.3 : 1.7;
  const common = {
    stroke: color,
    strokeWidth: sw,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none',
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'today' && (
        <>
          <Rect x={3} y={5} width={18} height={16} rx={3} {...common} />
          <Path d="M8 3v4M16 3v4M3 10h18" {...common} />
          {focused && <Circle cx={12} cy={15.5} r={2} fill={color} />}
        </>
      )}

      {name === 'tasks' && (
        <>
          <Rect x={3} y={4} width={18} height={17} rx={3} {...common} />
          <Path d="M8 11.5l2.5 2.5L16 8.5" {...common} />
        </>
      )}

      {name === 'team' && (
        <>
          <Circle cx={9} cy={8} r={3.4} {...common} />
          <Path d="M3 19.5c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5" {...common} />
          <Path d="M16.5 6.4a3.4 3.4 0 0 1 0 6.5M18 14.6c2 .7 3.4 2.4 3.4 4.9" {...common} />
        </>
      )}

      {name === 'more' && (
        <>
          <Circle cx={12} cy={12} r={9} {...common} />
          <Circle cx={8} cy={12} r={1.2} fill={color} />
          <Circle cx={12} cy={12} r={1.2} fill={color} />
          <Circle cx={16} cy={12} r={1.2} fill={color} />
        </>
      )}
    </Svg>
  );
}
