/**
 * "More" — the overflow for everything that was in the web sidebar but is
 * not a daily destination, plus account and environment info.
 *
 * Grouped lists are the native convention for this, rather than a nav rail.
 * Row height is a minimum, not a fixed 52dp, so a large font scale grows the
 * row instead of clipping its label.
 */
import { Pressable, Text, View } from 'react-native';
import { Badge, Screen, SectionHeader } from '@/components/ui';
import { useAuth } from '@/auth';
import { env } from '@/config/env';
import { MAX_FONT_SCALE, useResponsive } from '@/theme/responsive';

type Row = { label: string; hint?: string; badge?: string };

const GROUPS: { title: string; rows: Row[] }[] = [
  {
    title: 'Organisation',
    rows: [
      { label: 'Industries' },
      { label: 'Ministers' },
      { label: 'Companies' },
      { label: 'Departments' },
      { label: 'Employees' },
    ],
  },
  {
    title: 'Work',
    rows: [
      { label: 'Calendar' },
      { label: 'Pillars' },
      { label: 'Team Live' },
      { label: 'Google Sheet view' },
    ],
  },
  {
    title: 'Activity',
    rows: [{ label: 'Chat', badge: '3' }, { label: 'Requests' }, { label: 'Activity history' }],
  },
  {
    title: 'Settings',
    rows: [{ label: 'Designations' }, { label: 'Working hours' }],
  },
];

function ListGroup({ title, rows }: { title: string; rows: Row[] }) {
  const r = useResponsive();

  return (
    <View style={{ gap: 8 }}>
      <Text className="text-micro font-semibold uppercase text-text-subtle">{title}</Text>
      <View className="overflow-hidden rounded-xl border border-border bg-background">
        {rows.map((row, index) => (
          <Pressable
            key={row.label}
            accessibilityRole="button"
            className={`active:opacity-60 ${index > 0 ? 'border-t border-border' : ''}`}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
              paddingHorizontal: r.cardPadding,
              paddingVertical: 10,
              minHeight: Math.max(52, r.controlHeight + 6),
            }}
          >
            <Text
              className="text-body text-text"
              style={{ flex: 1 }}
              numberOfLines={2}
              maxFontSizeMultiplier={MAX_FONT_SCALE}
            >
              {row.label}
            </Text>
            {Boolean(row.badge) && <Badge label={row.badge as string} tone="danger" />}
            <Text className="text-body text-text-subtle" maxFontSizeMultiplier={MAX_FONT_SCALE}>
              ›
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export default function MoreScreen() {
  const r = useResponsive();
  const { user, signOut } = useAuth();
  const avatar = Math.max(44, Math.min(56, r.controlHeight + 6));

  return (
    <Screen gap={r.sectionGap - 4}>
      <SectionHeader title="More" />

      <View
        className="flex-row items-center rounded-xl border border-border bg-background"
        style={{ padding: r.cardPadding, gap: r.gap }}
      >
        <View
          className="items-center justify-center rounded-full bg-primary-soft"
          style={{ width: avatar, height: avatar }}
        >
          <Text
            className="text-heading font-bold text-primary-strong"
            maxFontSizeMultiplier={MAX_FONT_SCALE}
          >
            {(user?.name ?? 'U').charAt(0).toUpperCase()}
          </Text>
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text
            className="text-body font-semibold text-text"
            numberOfLines={1}
            maxFontSizeMultiplier={MAX_FONT_SCALE}
          >
            {user?.name ?? 'Signed in'}
          </Text>
          <Text
            className="text-caption text-text-muted"
            numberOfLines={1}
            maxFontSizeMultiplier={MAX_FONT_SCALE}
          >
            {user?.email ?? '—'}
          </Text>
        </View>
      </View>

      {GROUPS.map((group) => (
        <ListGroup key={group.title} title={group.title} rows={group.rows} />
      ))}

      <View style={{ gap: 8 }}>
        <Text className="text-micro font-semibold uppercase text-text-subtle">Environment</Text>
        <View
          className="rounded-xl border border-border bg-background"
          style={{ padding: r.cardPadding, gap: 6 }}
        >
          <Text className="text-caption text-text-muted">
            {env.appEnv} · {env.apiUrl}
          </Text>
          <Text className="text-caption text-text-subtle">
            {r.width}×{r.height}dp · {r.widthClass}
            {r.isLandscape ? ' · landscape' : ''}
          </Text>
          {env.mockApi && (
            <Text className="text-caption text-danger">
              MOCK_API is on — all data is faked in-app, nothing hits the network.
            </Text>
          )}
          {env.configProblems.map((problem) => (
            <Text key={problem} className="text-caption text-danger">
              {problem}
            </Text>
          ))}
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={() => void signOut()}
        className="items-center justify-center rounded-lg border border-danger bg-background active:opacity-70"
        style={{ minHeight: r.controlHeight, paddingVertical: 8 }}
      >
        <Text
          className="text-button font-semibold text-danger"
          maxFontSizeMultiplier={MAX_FONT_SCALE}
        >
          Sign out
        </Text>
      </Pressable>
    </Screen>
  );
}
