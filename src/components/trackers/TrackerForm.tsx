/**
 * The Add tracker form. Owns its own field state and hands a finished
 * TrackerInput upward; it knows nothing about navigation or the API.
 *
 * Two modes, because the two ways of logging time know different things:
 *  - Timer:  starts now, duration unknown, so there is nothing to set but the
 *            category and the note.
 *  - Manual: start and duration are both stated up front.
 *
 * Start time is a 15-minute stepper rather than a native time picker on
 * purpose: @react-native-community/datetimepicker ships native code that is
 * not in Expo Go's module set, so it would force a development build. Two
 * steppers and a computed end time cost nothing and work everywhere.
 */
import { useState } from 'react';
import { Text, View } from 'react-native';
import { Button, Chip, Input, Segmented, Stepper } from '@/components/ui';
import { CATEGORIES } from '@/lib/categories';
import { formatMinutes } from '@/lib/format';
import { MAX_FONT_SCALE, useResponsive } from '@/theme/responsive';
import type { CategoryKey } from '@/theme';
import type { Priority, TrackerInput, TrackerMode } from '@/types';

const STEP_MINUTES = 15;
const MINUTES_PER_DAY = 24 * 60;

/** Minutes-from-midnight → "09:00". */
function clockFromMinutes(total: number): string {
  const wrapped = ((total % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY;
  const hh = Math.floor(wrapped / 60);
  const mm = wrapped % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

/** Now, rounded down to the previous 15 minutes. */
function defaultStartMinutes(): number {
  const now = new Date();
  const total = now.getHours() * 60 + now.getMinutes();
  return Math.floor(total / STEP_MINUTES) * STEP_MINUTES;
}

/** Minutes-from-midnight → an ISO timestamp on today's date. */
function isoFromMinutes(total: number): string {
  const date = new Date();
  date.setHours(Math.floor(total / 60), total % 60, 0, 0);
  return date.toISOString();
}

export type TrackerFormTask = {
  id: string;
  title: string;
  priority: Priority;
};

export function TrackerForm({
  task,
  onSave,
  isSaving = false,
}: {
  /** Task to log against, if the form was opened from one. */
  task?: TrackerFormTask | null;
  onSave: (input: TrackerInput) => void;
  isSaving?: boolean;
}) {
  const r = useResponsive();
  const [mode, setMode] = useState<TrackerMode>('manual');
  const [startMinutes, setStartMinutes] = useState(defaultStartMinutes);
  const [minutes, setMinutes] = useState(90);
  const [category, setCategory] = useState<CategoryKey>('work');
  const [note, setNote] = useState('');

  const isTimer = mode === 'timer';

  const submit = () => {
    onSave({
      categoryKey: category,
      mode,
      // A timer starts at the moment it is saved; a manual entry at the stated time.
      startsAt: isTimer ? new Date().toISOString() : isoFromMinutes(startMinutes),
      minutes: isTimer ? 0 : minutes,
      taskId: task?.id,
      note: note.trim() || undefined,
    });
  };

  return (
    <View style={{ gap: r.sectionGap }}>
      <Segmented
        label="Entry mode"
        value={mode}
        onChange={setMode}
        options={[
          { value: 'timer', label: 'Timer' },
          { value: 'manual', label: 'Manual' },
        ]}
      />

      {isTimer ? (
        <View
          className="items-center rounded-xl border border-border-strong bg-surface"
          style={{ padding: r.cardPadding, gap: r.gap }}
        >
          <Text
            className="text-micro font-semibold uppercase text-text-muted"
            maxFontSizeMultiplier={MAX_FONT_SCALE}
          >
            Ready to start
          </Text>
          <Text
            className="text-display font-bold text-text"
            style={{ fontVariant: ['tabular-nums'] }}
            maxFontSizeMultiplier={MAX_FONT_SCALE}
          >
            00:00:00
          </Text>
          <Text className="text-caption text-text-muted" style={{ textAlign: 'center' }}>
            Runs in the background. Stop it from Today.
          </Text>
        </View>
      ) : (
        <View style={{ gap: r.gap }}>
          <View
            className="rounded-xl border border-border bg-background"
            style={{ padding: r.cardPadding, gap: r.gap + 2 }}
          >
            <View className="flex-row items-center" style={{ gap: 12 }}>
              <Text
                className="text-body text-text"
                style={{ flex: 1 }}
                maxFontSizeMultiplier={MAX_FONT_SCALE}
              >
                Starts at
              </Text>
              <Stepper
                label="Start time"
                value={startMinutes}
                display={clockFromMinutes(startMinutes)}
                onChange={setStartMinutes}
                step={STEP_MINUTES}
                min={0}
                max={MINUTES_PER_DAY - STEP_MINUTES}
              />
            </View>

            <View className="border-t border-border" />

            <View className="flex-row items-center" style={{ gap: 12 }}>
              <Text
                className="text-body text-text"
                style={{ flex: 1 }}
                maxFontSizeMultiplier={MAX_FONT_SCALE}
              >
                Duration
              </Text>
              <Stepper
                label="Duration"
                value={minutes}
                display={formatMinutes(minutes)}
                onChange={setMinutes}
                step={STEP_MINUTES}
                min={STEP_MINUTES}
                max={MINUTES_PER_DAY}
              />
            </View>
          </View>

          <Text className="text-caption text-text-muted">
            Ends at {clockFromMinutes(startMinutes + minutes)}.
          </Text>
        </View>
      )}

      <View style={{ gap: 10 }}>
        <Text className="text-micro font-semibold uppercase text-text-muted">Category</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {CATEGORIES.map((option) => (
            <Chip
              key={option.key}
              label={option.label}
              dotColor={option.color}
              selected={category === option.key}
              onPress={() => setCategory(option.key)}
            />
          ))}
        </View>
      </View>

      {task ? (
        <View style={{ gap: 10 }}>
          <Text className="text-micro font-semibold uppercase text-text-muted">
            Against a task
          </Text>
          <View
            className="flex-row items-center rounded-xl border border-border bg-background"
            style={{ padding: r.cardPadding, gap: 10 }}
          >
            <View className="rounded-full bg-danger-soft" style={{ paddingHorizontal: 8, paddingVertical: 3 }}>
              <Text className="text-micro font-semibold uppercase text-danger">
                {task.priority}
              </Text>
            </View>
            <Text
              className="text-body text-text"
              style={{ flex: 1 }}
              numberOfLines={1}
              maxFontSizeMultiplier={MAX_FONT_SCALE}
            >
              {task.title}
            </Text>
          </View>
        </View>
      ) : (
        <Text className="text-caption text-text-muted">
          Not linked to a task. Open a task and log from there to bill time against it.
        </Text>
      )}

      <Input
        label="Note"
        value={note}
        onChangeText={setNote}
        placeholder="What did you work on?"
        editable={!isSaving}
        returnKeyType="done"
      />

      <Button
        label={isTimer ? 'Start timer' : 'Save tracker'}
        onPress={submit}
        loading={isSaving}
        disabled={isSaving}
      />
    </View>
  );
}
