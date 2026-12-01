/**
 * Sheet view, pushed from More › Google Sheet view.
 *
 * Every task in the organisation as a sortable grid — the spreadsheet people
 * already keep, with the app's own data in it.
 *
 * ---------------------------------------------------------------------------
 * LAYOUT: not a StackScreen
 * ---------------------------------------------------------------------------
 * The grid is 848dp wide and has to bleed to both edges, which the shared
 * scroll shell (gutters, a centred max-width column) exists to prevent. So
 * this screen lays itself out:
 *
 *   horizontal ScrollView        — the columns
 *     fixed-width View
 *       SheetHeaderRow           — pinned above the vertical scroller
 *       vertical ScrollView      — the rows
 *
 * Nesting them this way is what makes the header behave: it scrolls sideways
 * with its columns but never upward with the rows.
 *
 * `position: 'sticky'` does not exist in React Native, so the design's frozen
 * first column is NOT reproduced. Freezing it for real means two synchronised
 * ScrollViews, and syncing scroll offsets between them stutters on Android.
 * The task name is the first column instead, so it is what you see at rest,
 * and every row announces its full identity for a screen reader regardless of
 * which columns are on screen.
 */
import { useState } from 'react';
import { router } from 'expo-router';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { ScreenCenter } from '@/components/ui';
import { SheetHeaderRow, SheetRow } from '@/components/sheet';
import { RequireAuth } from '@/auth';
import { useAllTasks } from '@/hooks';
import { SHEET_COLUMNS, SHEET_WIDTH, sortTasks } from '@/lib/sheet';
import type { SheetColumnKey, SortDirection } from '@/lib/sheet';
import { colors } from '@/theme';
import { useResponsive } from '@/theme/responsive';

export default function SheetScreen() {
  const r = useResponsive();
  const [column, setColumn] = useState<SheetColumnKey>('priority');
  const [direction, setDirection] = useState<SortDirection>('asc');
  const { data, isPending, error } = useAllTasks();

  // Tapping the active column flips it; tapping another switches to it and
  // starts ascending, rather than inheriting the previous column's direction.
  const onSort = (key: SheetColumnKey) => {
    if (key === column) {
      setDirection((current) => (current === 'asc' ? 'desc' : 'asc'));
      return;
    }
    setColumn(key);
    setDirection('asc');
  };

  if (isPending) {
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
            {error?.message ?? 'Could not load the task sheet.'}
          </Text>
        </ScreenCenter>
      </RequireAuth>
    );
  }

  const rows = sortTasks(data, column, direction);
  const activeLabel =
    SHEET_COLUMNS.find((item) => item.key === column)?.label.toLowerCase() ?? column;

  return (
    <RequireAuth>
      <View style={{ flex: 1, backgroundColor: colors.canvas }}>
        <View
          className="flex-row items-baseline border-b border-border bg-background"
          style={{ gap: 10, paddingHorizontal: r.gutter, paddingVertical: 10 }}
        >
          <Text className="text-caption text-text-muted" style={{ flex: 1 }} numberOfLines={1}>
            {rows.length} {rows.length === 1 ? 'task' : 'tasks'} · sorted by {activeLabel}{' '}
            {direction === 'asc' ? 'ascending' : 'descending'}
          </Text>
          <Text className="text-micro text-text-muted">Scroll sideways →</Text>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={{ width: SHEET_WIDTH }}>
            <SheetHeaderRow column={column} direction={direction} onSort={onSort} />

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: r.gutter + r.insetBottom }}
            >
              {rows.map((task, index) => (
                <SheetRow
                  key={task.id}
                  task={task}
                  striped={index % 2 === 1}
                  onPress={() => router.push({ pathname: '/tasks/[id]', params: { id: task.id } })}
                />
              ))}
            </ScrollView>
          </View>
        </ScrollView>
      </View>
    </RequireAuth>
  );
}
