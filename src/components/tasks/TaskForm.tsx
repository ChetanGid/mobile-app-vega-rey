/**
 * Create a task.
 *
 * Only the fields a human must supply are here. Status, progress,
 * loggedSeconds, isRunning and commentCount are all derived server-side, and
 * `plan` is generated from today and the deadline — so this form is much
 * smaller than the Task resource it produces. See TaskInput.
 *
 * The deadline is a day-count stepper, not a date picker, for the same reason
 * as the tracker form: a native picker needs a package with native code that
 * Expo Go does not bundle, which would force a development build.
 */
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Button, Input, Stepper } from '@/components/ui';
import { MAX_FONT_SCALE, useResponsive } from '@/theme/responsive';
import type { Department, Priority, TaskInput } from '@/types';

const PRIORITIES: { key: Priority; hint: string }[] = [
  { key: 'P1', hint: 'Urgent' },
  { key: 'P2', hint: 'Normal' },
  { key: 'P3', hint: 'Later' },
];

/** Today plus `days`, at midnight, as an ISO string. */
function deadlineIso(days: number): string {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return date.toISOString();
}

function shortDate(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return new Intl.DateTimeFormat('en-GB', { month: 'short', day: 'numeric' }).format(date);
}

export function TaskForm({
  departments,
  defaultOwner,
  onSubmit,
  isSubmitting = false,
}: {
  departments: Department[];
  /** Pre-filled owner and head agent — usually the signed-in user. */
  defaultOwner: string;
  onSubmit: (input: TaskInput) => void;
  isSubmitting?: boolean;
}) {
  const r = useResponsive();
  const yours = departments.find((department) => department.isYours) ?? departments[0];

  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<Priority>('P1');
  const [pillar, setPillar] = useState('');
  const [hasDeadline, setHasDeadline] = useState(true);
  const [days, setDays] = useState(14);

  const canSubmit = title.trim().length > 0 && Boolean(yours);

  return (
    <View style={{ gap: r.sectionGap }}>
      <Input
        label="Title"
        value={title}
        onChangeText={setTitle}
        placeholder="What needs doing?"
        editable={!isSubmitting}
      />

      <View style={{ gap: 10 }}>
        <Text className="text-micro font-semibold uppercase text-text-muted">Priority</Text>
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel="Priority"
          style={{ flexDirection: 'row', gap: 8 }}
        >
          {PRIORITIES.map((option) => {
            const selected = priority === option.key;
            const isUrgent = option.key === 'P1';
            return (
              <Pressable
                key={option.key}
                accessibilityRole="radio"
                accessibilityState={{ selected, checked: selected }}
                accessibilityLabel={`${option.key}, ${option.hint}`}
                onPress={() => setPriority(option.key)}
                disabled={isSubmitting}
                className={`flex-1 items-center justify-center rounded-lg border active:opacity-70 ${
                  selected
                    ? isUrgent
                      ? 'border-danger bg-danger-soft'
                      : 'border-primary bg-primary-soft'
                    : 'border-border bg-background'
                }`}
                style={{ minHeight: r.controlHeight, gap: 2, paddingVertical: 6 }}
              >
                <Text
                  className={`text-button font-bold ${
                    selected ? (isUrgent ? 'text-danger' : 'text-primary-strong') : 'text-text-muted'
                  }`}
                  maxFontSizeMultiplier={MAX_FONT_SCALE}
                >
                  {option.key}
                </Text>
                <Text className="text-micro text-text-muted">{option.hint}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={{ gap: 10 }}>
        <Text className="text-micro font-semibold uppercase text-text-muted">
          People and place
        </Text>
        <View
          className="overflow-hidden rounded-xl border border-border bg-background"
          style={{ paddingVertical: 2 }}
        >
          {[
            { label: 'Department', value: yours?.name ?? '—' },
            { label: 'Assign to', value: defaultOwner },
            { label: 'Head agent', value: defaultOwner },
          ].map((row, index) => (
            <View
              key={row.label}
              className={`flex-row ${index > 0 ? 'border-t border-border' : ''}`}
              style={{
                alignItems: 'baseline',
                gap: 12,
                paddingHorizontal: r.cardPadding,
                paddingVertical: 12,
              }}
            >
              <Text className="text-caption text-text-muted" style={{ width: 104 }}>
                {row.label}
              </Text>
              <Text
                className="text-body text-text"
                style={{ flex: 1 }}
                numberOfLines={1}
                maxFontSizeMultiplier={MAX_FONT_SCALE}
              >
                {row.value}
              </Text>
            </View>
          ))}
        </View>
        <Text className="text-caption text-text-muted">
          Reassigning is not wired up yet — a new task starts on your own department.
        </Text>
      </View>

      <View style={{ gap: 10 }}>
        <Text className="text-micro font-semibold uppercase text-text-muted">Deadline</Text>
        <View
          className="rounded-xl border border-border bg-background"
          style={{ padding: r.cardPadding, gap: r.gap }}
        >
          {hasDeadline ? (
            <>
              <View className="flex-row items-center" style={{ gap: 12 }}>
                <Text
                  className="text-body text-text"
                  style={{ flex: 1 }}
                  maxFontSizeMultiplier={MAX_FONT_SCALE}
                >
                  Due in
                </Text>
                <Stepper
                  label="Days until the deadline"
                  value={days}
                  display={`${days} ${days === 1 ? 'day' : 'days'}`}
                  onChange={setDays}
                  min={1}
                  max={365}
                />
              </View>
              <View className="rounded-lg bg-surface" style={{ padding: 12, gap: 2 }}>
                <Text className="text-micro font-semibold uppercase text-text-muted">Plan</Text>
                <Text
                  className="text-body font-semibold text-text"
                  maxFontSizeMultiplier={MAX_FONT_SCALE}
                >
                  {days} days · {shortDate(0)} → {shortDate(days)}
                </Text>
                <Text className="text-caption text-text-muted">
                  Generated from today and the deadline.
                </Text>
              </View>
            </>
          ) : (
            <Text className="text-body text-text-muted">No deadline set.</Text>
          )}

          <Pressable
            accessibilityRole="button"
            onPress={() => setHasDeadline((on) => !on)}
            hitSlop={6}
            className="active:opacity-60"
            style={{ minHeight: 40, justifyContent: 'center' }}
          >
            <Text className="text-caption font-semibold text-primary-strong">
              {hasDeadline ? 'Remove the deadline' : 'Add a deadline'}
            </Text>
          </Pressable>
        </View>
      </View>

      <Input
        label="Pillar"
        value={pillar}
        onChangeText={setPillar}
        placeholder="Optional"
        editable={!isSubmitting}
      />

      <View style={{ gap: 10 }}>
        <Button
          label="Create task"
          onPress={() => {
            if (!canSubmit || !yours) return;
            onSubmit({
              title: title.trim(),
              priority,
              departmentId: yours.id,
              owner: defaultOwner,
              headAgent: defaultOwner,
              deadline: hasDeadline ? deadlineIso(days) : undefined,
              pillar: pillar.trim() || undefined,
            });
          }}
          loading={isSubmitting}
          disabled={!canSubmit || isSubmitting}
        />
        {!canSubmit && (
          <Text className="text-caption text-text-muted" style={{ textAlign: 'center' }}>
            Give the task a title first.
          </Text>
        )}
      </View>
    </View>
  );
}
