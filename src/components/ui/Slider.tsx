/**
 * Draggable value slider, used for task progress.
 *
 * Built on PanResponder from React Native core — deliberately NOT on
 * @react-native-community/slider. That package ships native code, which is not
 * in Expo Go's bundled module set, so adding it would force every developer
 * onto a development build just to move one control. PanResponder needs no
 * dependency and no rebuild.
 *
 * It is also not built on react-native-gesture-handler: this is a single-axis
 * drag inside a fixed track with no competing gestures, so the extra
 * worklet/Reanimated machinery buys nothing here.
 *
 * Two callbacks, deliberately: `onChange` fires continuously so the label can
 * track the thumb, while `onCommit` fires once the gesture ends. Callers that
 * persist the value should use `onCommit`, or a single drag becomes dozens of
 * requests.
 *
 * No refs here, on purpose. The handlers close over the current props and the
 * responder is rebuilt when they change — PanResponder.create only assembles a
 * plain object of callbacks, so that is cheap, and React Native reads the
 * handlers from the view's current props on every touch event, so a rebuild
 * mid-drag is safe. The ref-based alternative (`useRef(PanResponder.create())`)
 * fails this project's react-hooks/refs lint rule, which rejects reading or
 * capturing a ref during render.
 *
 * Accessibility: the track is one `adjustable` element with increment and
 * decrement actions, so it is fully usable without dragging. Dragging is an
 * enhancement, never the only way.
 */
import { useCallback, useMemo, useState } from 'react';
import { PanResponder, View, type LayoutChangeEvent } from 'react-native';
import { colors } from '@/theme';

const THUMB = 28;
const TRACK_HEIGHT = 8;

export function Slider({
  value,
  onChange,
  onCommit,
  min = 0,
  max = 100,
  step = 1,
  label,
  valueText,
  color = colors.primary,
}: {
  value: number;
  onChange: (next: number) => void;
  /** Fired once when the drag ends, or immediately on an a11y adjustment. */
  onCommit?: (next: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label: string;
  /** Spoken value, e.g. "40 percent". Falls back to the raw number. */
  valueText?: string;
  color?: string;
}) {
  const [width, setWidth] = useState(0);

  const snap = useCallback(
    (ratio: number) => {
      const raw = min + ratio * (max - min);
      const stepped = Math.round(raw / step) * step;
      return Math.min(max, Math.max(min, stepped));
    },
    [min, max, step],
  );

  const handleLayout = (event: LayoutChangeEvent) => {
    setWidth(event.nativeEvent.layout.width);
  };

  const responder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        // Claim the gesture so a parent ScrollView does not steal the drag.
        onPanResponderTerminationRequest: () => false,
        // locationX is relative to the track, so a tap anywhere on it jumps
        // the thumb there — the same gesture a native slider supports.
        onPanResponderGrant: (event) => {
          if (width <= 0) return;
          onChange(snap(event.nativeEvent.locationX / width));
        },
        onPanResponderMove: (event) => {
          if (width <= 0) return;
          onChange(snap(event.nativeEvent.locationX / width));
        },
        onPanResponderRelease: (event) => {
          if (width <= 0) return;
          onCommit?.(snap(event.nativeEvent.locationX / width));
        },
      }),
    [width, snap, onChange, onCommit],
  );

  const adjust = (next: number) => {
    const clamped = Math.min(max, Math.max(min, next));
    onChange(clamped);
    onCommit?.(clamped);
  };

  const ratio = max === min ? 0 : (value - min) / (max - min);
  const clampedRatio = Math.min(1, Math.max(0, ratio));
  // Keep the thumb fully inside the track at both ends.
  const thumbLeft = clampedRatio * Math.max(0, width - THUMB);

  return (
    <View
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ now: value, min, max, text: valueText }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(event) => {
        if (event.nativeEvent.actionName === 'increment') adjust(value + step);
        if (event.nativeEvent.actionName === 'decrement') adjust(value - step);
      }}
      onLayout={handleLayout}
      // Tall enough to be a 44dp target even though the track is 8dp.
      style={{ height: 44, justifyContent: 'center' }}
      {...responder.panHandlers}
    >
      <View
        className="overflow-hidden rounded-full bg-surface-strong"
        style={{ height: TRACK_HEIGHT }}
      >
        <View
          style={{
            width: `${clampedRatio * 100}%`,
            height: '100%',
            borderRadius: 999,
            backgroundColor: color,
          }}
        />
      </View>

      {width > 0 && (
        <View
          // Decorative: the wrapper owns the semantics.
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: thumbLeft,
            width: THUMB,
            height: THUMB,
            borderRadius: 999,
            backgroundColor: colors.background,
            borderWidth: 2,
            borderColor: color,
          }}
        />
      )}
    </View>
  );
}
