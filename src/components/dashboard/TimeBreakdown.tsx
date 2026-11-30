/**
 * Where the day went, by category.
 *
 * Native redesign note — the web version used an 8-cell grid that would be
 * unreadably cramped at phone width. On a phone this is a horizontally
 * scrolling row of tiles: each stays a comfortable tap target, and the order
 * communicates priority rather than forcing every category into view.
 *
 * Past tablet width that trade-off inverts — there IS room for all eight, and
 * hiding them behind a sideways scroll wastes it. So the same data renders as
 * a wrapping grid once the viewport can fit three or more tiles per row.
 */
import { Pressable, ScrollView, Text, View } from 'react-native';
import { categoryColors } from '@/theme';
import { MAX_FONT_SCALE, useResponsive } from '@/theme/responsive';
import { formatMinutes } from '@/lib/format';
import type { TimeCategory } from '@/types';

const MIN_TILE = 132;

function Tile({
  category,
  width,
  padding,
  onSelect,
}: {
  category: TimeCategory;
  width: number | `${number}%`;
  padding: number;
  onSelect?: (key: TimeCategory['key']) => void;
}) {
  const accent = categoryColors[category.key];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${category.label}, ${formatMinutes(category.minutes)}`}
      onPress={() => onSelect?.(category.key)}
      className="rounded-lg border border-border bg-background active:opacity-70"
      style={{ width, padding, gap: 8 }}
    >
      <View style={{ width: 24, height: 4, borderRadius: 2, backgroundColor: accent }} />
      <Text
        className="text-caption text-text-muted"
        numberOfLines={1}
        maxFontSizeMultiplier={MAX_FONT_SCALE}
      >
        {category.label}
      </Text>
      <Text
        className="text-heading font-bold text-text"
        numberOfLines={1}
        adjustsFontSizeToFit
        maxFontSizeMultiplier={MAX_FONT_SCALE}
      >
        {formatMinutes(category.minutes)}
      </Text>
    </Pressable>
  );
}

export function TimeBreakdown({
  categories,
  onSelect,
}: {
  categories: TimeCategory[];
  onSelect?: (key: TimeCategory['key']) => void;
}) {
  const r = useResponsive();
  const padding = r.widthClass === 'compact' ? 10 : 12;

  // How many tiles fit across at a readable size?
  const perRow = Math.floor((r.contentWidth + r.gap) / (MIN_TILE + r.gap));

  if (perRow >= 3) {
    const tileWidth = Math.floor((r.contentWidth - r.gap * (perRow - 1)) / perRow);
    return (
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: r.gap }}>
        {categories.map((category) => (
          <Tile
            key={category.key}
            category={category}
            width={tileWidth}
            padding={padding}
            onSelect={onSelect}
          />
        ))}
      </View>
    );
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: r.gap - 2, paddingHorizontal: r.gutter }}
      // Let tiles bleed to the screen edge while keeping the page gutter.
      // Must use the LIVE gutter — a hard-coded -20 desynced from the page.
      style={{ marginHorizontal: -r.gutter }}
    >
      {categories.map((category) => (
        <Tile
          key={category.key}
          category={category}
          width={r.tileWidth}
          padding={padding}
          onSelect={onSelect}
        />
      ))}
    </ScrollView>
  );
}
