/**
 * Weekly working-hours editor.
 *
 * Uses React Native's own `Switch` rather than a hand-built toggle: it is in
 * core, so it needs no dependency, and it already carries the platform's
 * switch semantics and VoiceOver/TalkBack behaviour.
 *
 * Only one day's times are editable at a time. Seven rows each carrying two
 * steppers is 28 controls on one screen; selecting a row and editing it below
 * keeps the week readable and the targets full-size.
 *
 * Start can never reach End and End can never fall below Start, enforced in
 * the setters rather than validated after the fact — an invalid range should
 * not be reachable.
 */
import { Pressable, Switch, Text, View } from 'react-native';
import { Stepper } from '@/components/ui';
import { clockFromMinutes, WEEKDAY_NAMES, WEEKDAY_ORDER } from '@/lib/schedule';
import { formatMinutes } from '@/lib/format';
import { colors } from '@/theme';
import { MAX_FONT_SCALE, useResponsive } from '@/theme/responsive';
import type { WeekdayKey, WeekSchedule } from '@/types';

const STEP = 30;
const MINUTES_PER_DAY = 24 * 60;

export function ScheduleEditor({
  week,
  editing,
  onEdit,
  onChange,
  disabled = false,
}: {
  week: WeekSchedule;
  /** Day whose times the panel below is editing, or null. */
  editing: WeekdayKey | null;
  onEdit: (key: WeekdayKey | null) => void;
  onChange: (next: WeekSchedule) => void;
  disabled?: boolean;
}) {
  const r = useResponsive();

  const patch = (key: WeekdayKey, changes: Partial<WeekSchedule[WeekdayKey]>) => {
    onChange({ ...week, [key]: { ...week[key], ...changes } });
  };

  const current = editing ? week[editing] : null;

  return (
    <View style={{ gap: r.sectionGap }}>
      <View className="overflow-hidden rounded-xl border border-border bg-background">
        {WEEKDAY_ORDER.map((key, index) => {
          const day = week[key];
          const isEditing = editing === key;

          return (
            <View
              key={key}
              className={`flex-row items-center ${index > 0 ? 'border-t border-border' : ''}`}
              style={{
                gap: 12,
                paddingHorizontal: r.cardPadding,
                paddingVertical: 10,
                minHeight: 60,
              }}
            >
              <Switch
                accessibilityLabel={`${WEEKDAY_NAMES[key]}, ${
                  day.isWorkingDay ? 'a working day' : 'a rest day'
                }`}
                value={day.isWorkingDay}
                disabled={disabled}
                onValueChange={(next) => {
                  patch(key, { isWorkingDay: next });
                  // Turning a day on is almost always followed by setting its
                  // hours, so open it; turning it off closes the panel.
                  onEdit(next ? key : null);
                }}
                trackColor={{ true: colors.primaryStrong, false: colors.borderStrong }}
                thumbColor={colors.background}
              />

              <Text
                className={`text-body ${
                  day.isWorkingDay ? 'font-semibold text-text' : 'text-text-muted'
                }`}
                style={{ flex: 1 }}
                numberOfLines={1}
                maxFontSizeMultiplier={MAX_FONT_SCALE}
              >
                {WEEKDAY_NAMES[key]}
              </Text>

              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: isEditing, disabled: !day.isWorkingDay }}
                accessibilityLabel={`Edit hours for ${WEEKDAY_NAMES[key]}`}
                onPress={() => onEdit(isEditing ? null : key)}
                disabled={!day.isWorkingDay || disabled}
                hitSlop={4}
                className={`items-center justify-center rounded-md active:opacity-70 ${
                  day.isWorkingDay
                    ? isEditing
                      ? 'border border-primary bg-primary-soft'
                      : 'border border-border bg-background'
                    : ''
                }`}
                style={{ minHeight: 36, paddingHorizontal: 10 }}
              >
                <Text
                  className={`text-caption font-semibold ${
                    day.isWorkingDay ? 'text-text' : 'text-text-muted'
                  }`}
                  style={{ fontVariant: ['tabular-nums'] }}
                  maxFontSizeMultiplier={MAX_FONT_SCALE}
                >
                  {day.isWorkingDay
                    ? `${clockFromMinutes(day.start)} – ${clockFromMinutes(day.end)}`
                    : 'Rest day'}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </View>

      {editing && current && current.isWorkingDay && (
        <View
          className="rounded-xl border border-border-strong bg-background"
          style={{ padding: r.cardPadding, gap: r.gap }}
        >
          <Text
            className="text-body font-semibold text-text"
            maxFontSizeMultiplier={MAX_FONT_SCALE}
          >
            {WEEKDAY_NAMES[editing]}
          </Text>

          <View className="flex-row items-center" style={{ gap: 12 }}>
            <Text className="text-body text-text" style={{ flex: 1 }}>
              Starts
            </Text>
            <Stepper
              label={`Start time on ${WEEKDAY_NAMES[editing]}`}
              value={current.start}
              display={clockFromMinutes(current.start)}
              onChange={(next) => patch(editing, { start: Math.min(next, current.end - STEP) })}
              step={STEP}
              min={0}
              max={current.end - STEP}
            />
          </View>

          <View className="border-t border-border" />

          <View className="flex-row items-center" style={{ gap: 12 }}>
            <Text className="text-body text-text" style={{ flex: 1 }}>
              Ends
            </Text>
            <Stepper
              label={`End time on ${WEEKDAY_NAMES[editing]}`}
              value={current.end}
              display={clockFromMinutes(current.end)}
              onChange={(next) => patch(editing, { end: Math.max(next, current.start + STEP) })}
              step={STEP}
              min={current.start + STEP}
              max={MINUTES_PER_DAY}
            />
          </View>

          <Text className="text-caption text-text-muted">
            {formatMinutes(Math.max(0, current.end - current.start))} scheduled. Clocking in
            still records what you actually work.
          </Text>
        </View>
      )}
    </View>
  );
}
