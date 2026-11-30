/**
 * Round tinted icon for a notification kind.
 *
 * Inline SVG for the same reason as TabBarIcon: @expo/vector-icons is outside
 * SDK 58's managed module set and its font loading throws on mount, while
 * react-native-svg ships with Expo Go.
 *
 * Kind is carried by shape AND tint, never tint alone, since several tints sit
 * close together in this warm palette.
 */
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors } from '@/theme';
import type { NotificationKind } from '@/types';

const PATHS: Record<NotificationKind, string> = {
  task: 'M9 11.5l2.5 2.5L17 8.5',
  request: 'M4 12h10m0 0l-4-4m4 4l-4 4M20 5v14',
  timer: 'M12 8v4l3 2M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z',
  day: 'M4 9h16M8 4v4m8-4v4M5 6h14v14H5z',
  comment: 'M20 15a3 3 0 0 1-3 3H8l-4 3V7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3z',
};

const TONES: Record<NotificationKind, { background: string; stroke: string }> = {
  task: { background: colors.primarySoft, stroke: colors.primaryStrong },
  request: { background: colors.infoSoft, stroke: colors.info },
  timer: { background: colors.dangerSoft, stroke: colors.danger },
  day: { background: colors.successSoft, stroke: colors.success },
  comment: { background: colors.surfaceStrong, stroke: colors.primaryStrong },
};

export function NotificationIcon({ kind, size = 36 }: { kind: NotificationKind; size?: number }) {
  const tone = TONES[kind];

  return (
    <View
      className="items-center justify-center rounded-full"
      style={{ width: size, height: size, backgroundColor: tone.background }}
    >
      <Svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24">
        <Path
          d={PATHS[kind]}
          stroke={tone.stroke}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </Svg>
    </View>
  );
}
