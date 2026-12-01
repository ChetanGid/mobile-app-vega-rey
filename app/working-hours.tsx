/**
 * Working hours, pushed from More › Working hours.
 *
 * The edited week is held locally and only sent on Save, so backing out of the
 * screen discards changes rather than half-applying them. `draft` is seeded
 * from the server copy the first time it arrives, using the render-time
 * adjustment pattern rather than an effect (see TaskProgressCard for why).
 *
 * NOTE: this screen edits the USER's hours. The department's working days are
 * shown read-only, because only its leader changes those — which is also what
 * makes Today say "not a working day on the department schedule". If
 * individuals are not meant to deviate from the department at all, this screen
 * becomes read-only for everyone but a leader.
 */
import { useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { Button, ScreenCenter, StackScreen } from '@/components/ui';
import { ScheduleEditor } from '@/components/schedule';
import { RequireAuth } from '@/auth';
import { useSaveSchedule, useSchedule } from '@/hooks';
import { formatMinutes } from '@/lib/format';
import { WEEKDAY_NAMES, weekMinutes } from '@/lib/schedule';
import { colors } from '@/theme';
import { MAX_FONT_SCALE, useResponsive } from '@/theme/responsive';
import type { WeekdayKey, WeekSchedule } from '@/types';

export default function WorkingHoursScreen() {
  const r = useResponsive();
  const { data, isPending, error } = useSchedule();
  const save = useSaveSchedule();

  const [draft, setDraft] = useState<WeekSchedule | null>(null);
  const [seen, setSeen] = useState<WeekSchedule | null>(null);
  const [editing, setEditing] = useState<WeekdayKey | null>('mon');

  // Adopt the server copy when it arrives, or when it genuinely changes.
  if (data && data.week !== seen) {
    setSeen(data.week);
    setDraft(data.week);
  }

  if (isPending || !draft) {
    return (
      <RequireAuth>
        <ScreenCenter>
          <ActivityIndicator size="large" color={colors.primary} />
        </ScreenCenter>
      </RequireAuth>
    );
  }

  if (error || !data) {
    return (
      <RequireAuth>
        <ScreenCenter>
          <Text className="text-center text-body text-danger">
            {error?.message ?? 'Could not load your schedule.'}
          </Text>
        </ScreenCenter>
      </RequireAuth>
    );
  }

  const total = weekMinutes(draft);
  const workingCount = Object.values(draft).filter((day) => day.isWorkingDay).length;
  const isDirty = draft !== data.week;

  return (
    <RequireAuth>
      <StackScreen>
        <View
          className="flex-row items-center rounded-xl border border-border-strong bg-surface"
          style={{ padding: r.cardPadding, gap: r.gap }}
        >
          <View style={{ flex: 1, gap: 2 }}>
            <Text className="text-micro font-semibold uppercase text-text-muted">
              Scheduled each week
            </Text>
            <Text
              className="text-title font-bold text-text"
              maxFontSizeMultiplier={MAX_FONT_SCALE}
            >
              {formatMinutes(total)}
            </Text>
          </View>
          <View style={{ gap: 2, alignItems: 'flex-end' }}>
            <Text className="text-micro font-semibold uppercase text-text-muted">
              Working days
            </Text>
            <Text className="text-heading font-bold text-text">{workingCount} of 7</Text>
          </View>
        </View>

        <ScheduleEditor
          week={draft}
          editing={editing}
          onEdit={setEditing}
          onChange={setDraft}
          disabled={save.isPending}
        />

        <View style={{ gap: 8 }}>
          <Text className="text-micro font-semibold uppercase text-text-muted">
            Department schedule
          </Text>
          <View
            className="rounded-xl border border-border bg-background"
            style={{ padding: r.cardPadding, gap: 6 }}
          >
            <Text
              className="text-body font-semibold text-text"
              maxFontSizeMultiplier={MAX_FONT_SCALE}
            >
              {data.departmentName}
            </Text>
            <Text className="text-caption text-text-muted">
              {data.departmentWorkingDays.map((key) => WEEKDAY_NAMES[key]).join(', ')}
            </Text>
            <Text className="text-caption text-text-muted">
              Set by {data.departmentLeader}. Days outside this show as “not a working day” on
              Today, and no gap is recorded for them.
            </Text>
          </View>
        </View>

        <Button
          label={isDirty ? 'Save schedule' : 'Saved'}
          onPress={() => save.mutate(draft)}
          loading={save.isPending}
          disabled={!isDirty || save.isPending}
        />
      </StackScreen>
    </RequireAuth>
  );
}
