/**
 * The task metadata that TaskCard deliberately leaves out.
 *
 * TaskCard's note says ten fields at once is noise on a phone and "the rest
 * moves to the detail screen" — this is that list, and it sits behind a
 * disclosure so the detail screen does not reproduce the same wall of text.
 *
 * Unset fields render as "Not set" in muted text rather than being dropped:
 * the mock task has no pillar, deadline or plan, and silently omitting them
 * would make the screen look complete when it is not.
 */
import { Text, View } from 'react-native';
import { formatDate } from '@/lib/format';
import { MAX_FONT_SCALE, useResponsive } from '@/theme/responsive';
import type { Task } from '@/types';

type Row = { label: string; value?: string };

export function taskDetailRows(task: Task): Row[] {
  return [
    { label: 'Owner', value: task.owner },
    { label: 'Assigned by', value: task.assignedBy },
    { label: 'Head agent', value: task.headAgent },
    { label: 'Department', value: task.department },
    { label: 'Pillar', value: task.pillar },
    { label: 'Deadline', value: task.deadline ? formatDate(task.deadline) : undefined },
    { label: 'Plan', value: task.plan },
  ];
}

export function TaskDetailsList({ task }: { task: Task }) {
  const r = useResponsive();
  const rows = taskDetailRows(task);

  return (
    <View>
      {rows.map((row, index) => (
        <View
          key={row.label}
          className={`flex-row ${index > 0 ? 'border-t border-border' : ''}`}
          style={{
            alignItems: 'baseline',
            gap: 12,
            paddingHorizontal: r.cardPadding,
            paddingVertical: 10,
          }}
        >
          <Text
            className="text-caption text-text-muted"
            style={{ width: 104 }}
            numberOfLines={2}
            maxFontSizeMultiplier={MAX_FONT_SCALE}
          >
            {row.label}
          </Text>
          <Text
            className={`text-body ${row.value ? 'text-text' : 'text-text-muted'}`}
            style={{ flex: 1 }}
            numberOfLines={3}
            maxFontSizeMultiplier={MAX_FONT_SCALE}
          >
            {row.value ?? 'Not set'}
          </Text>
        </View>
      ))}
    </View>
  );
}
