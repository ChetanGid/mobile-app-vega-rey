/**
 * The sortable header of Sheet view.
 *
 * Sits INSIDE the horizontal scroller and ABOVE the vertical one, so it stays
 * put as rows scroll past and slides with the columns as you scroll sideways —
 * which is the behaviour that matters: after a long scroll down you still need
 * to know which column is which.
 *
 * Direction is shown by an arrow glyph as well as the tint, and announced
 * through the accessibility label, so the current sort is never tint alone.
 */
import { Pressable, Text, View } from 'react-native';
import { SHEET_COLUMNS } from '@/lib/sheet';
import type { SheetColumnKey, SortDirection } from '@/lib/sheet';

export function SheetHeaderRow({
  column,
  direction,
  onSort,
}: {
  column: SheetColumnKey;
  direction: SortDirection;
  onSort: (key: SheetColumnKey) => void;
}) {
  return (
    <View className="flex-row border-b border-border-strong bg-surface">
      {SHEET_COLUMNS.map((item) => {
        const active = item.key === column;

        return (
          <Pressable
            key={item.key}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={
              active
                ? `Sort by ${item.label}, currently ${
                    direction === 'asc' ? 'ascending' : 'descending'
                  }`
                : `Sort by ${item.label}`
            }
            onPress={() => onSort(item.key)}
            className={`flex-row items-center border-r border-border active:opacity-70 ${
              active ? 'bg-surface-strong' : ''
            }`}
            style={{
              width: item.width,
              minHeight: 44,
              paddingHorizontal: 12,
              paddingVertical: 10,
              gap: 6,
            }}
          >
            <Text
              className={`text-micro font-semibold uppercase ${
                active ? 'text-text' : 'text-text-muted'
              }`}
              style={{ flex: 1 }}
              numberOfLines={1}
              // Not scaled: the columns are a fixed pixel grid, and a larger
              // label here would wrap into the row below rather than widen it.
              maxFontSizeMultiplier={1}
            >
              {item.label}
            </Text>
            {active && (
              <Text className="text-micro font-bold text-primary-strong" maxFontSizeMultiplier={1}>
                {direction === 'asc' ? '↑' : '↓'}
              </Text>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}
