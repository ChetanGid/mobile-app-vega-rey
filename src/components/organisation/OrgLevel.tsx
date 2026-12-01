/**
 * One level of the organisation tree, whichever level it is.
 *
 * Industries, Ministers, Companies, Departments and Employees were five rows
 * in the More menu. They are not five lists — they are the five depths of one
 * hierarchy — so this is one component, and both organisation routes render
 * it. A node's own `childLabel` supplies the only thing that differs.
 *
 * A node with no children is a leaf and gets the identity card instead of an
 * empty list, which is how a person renders.
 */
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { Badge } from '@/components/ui';
import { OrgBreadcrumbs } from './OrgBreadcrumbs';
import { levelLabel, orgInitials } from '@/lib/organisation';
import { MAX_FONT_SCALE, useResponsive } from '@/theme/responsive';
import type { OrgLocation } from '@/lib/organisation';
import type { OrgNode } from '@/types';

function ChildRow({
  node,
  first,
  onPress,
}: {
  node: OrgNode;
  first: boolean;
  onPress: () => void;
}) {
  const r = useResponsive();
  const count = node.children.length;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        count > 0
          ? `${node.name}, ${count} ${(node.childLabel ?? 'items').toLowerCase()}`
          : `${node.name}, nothing below`
      }
      onPress={onPress}
      className={`flex-row items-center bg-background active:opacity-60 ${
        first ? '' : 'border-t border-border'
      }`}
      style={{
        gap: 12,
        paddingHorizontal: r.cardPadding,
        paddingVertical: 12,
        minHeight: Math.max(64, r.controlHeight + 18),
      }}
    >
      <View
        className={`items-center justify-center rounded-lg ${
          node.isYours ? 'bg-primary-soft' : 'bg-surface-strong'
        }`}
        style={{ width: 36, height: 36 }}
      >
        <Text
          className={`text-caption font-bold ${
            node.isYours ? 'text-primary-strong' : 'text-text-muted'
          }`}
          maxFontSizeMultiplier={1}
        >
          {orgInitials(node.name)}
        </Text>
      </View>

      <View style={{ flex: 1, gap: 2 }}>
        <View className="flex-row items-center" style={{ gap: 8 }}>
          <Text
            className="text-body font-semibold text-text"
            style={{ flex: 1 }}
            numberOfLines={1}
            maxFontSizeMultiplier={MAX_FONT_SCALE}
          >
            {node.name}
          </Text>
          {node.isYours && <Badge label="Yours" tone="primary" />}
        </View>
        {Boolean(node.subtitle) && (
          <Text
            className="text-caption text-text-muted"
            numberOfLines={1}
            maxFontSizeMultiplier={MAX_FONT_SCALE}
          >
            {node.subtitle}
          </Text>
        )}
      </View>

      <View className="flex-row items-center" style={{ gap: 8 }}>
        {count > 0 && (
          <Text
            className="text-caption text-text-muted"
            style={{ fontVariant: ['tabular-nums'] }}
            maxFontSizeMultiplier={MAX_FONT_SCALE}
          >
            {count}
          </Text>
        )}
        <Text className="text-body text-text-muted" maxFontSizeMultiplier={1}>
          ›
        </Text>
      </View>
    </Pressable>
  );
}

export function OrgLevel({ location }: { location: OrgLocation }) {
  const r = useResponsive();
  const { node, trail } = location;
  const isLeaf = node.children.length === 0;

  return (
    <View style={{ gap: r.gap }}>
      {/* Negative margin so the breadcrumb strip can scroll edge to edge
          inside a shell that pads its children by the gutter. */}
      <View style={{ marginHorizontal: -r.gutter, paddingLeft: r.gutter }}>
        <OrgBreadcrumbs trail={trail} />
      </View>

      <Text className="text-micro font-semibold uppercase text-text-muted">
        {levelLabel(node)}
      </Text>

      {isLeaf ? (
        <View
          className="rounded-xl border border-border-strong bg-surface"
          style={{ padding: r.cardPadding, gap: 12 }}
        >
          <View className="flex-row items-center" style={{ gap: 12 }}>
            <View
              className="items-center justify-center rounded-full bg-primary-soft"
              style={{ width: 48, height: 48 }}
            >
              <Text
                className="text-heading font-bold text-primary-strong"
                maxFontSizeMultiplier={1}
              >
                {orgInitials(node.name)}
              </Text>
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <Text
                className="text-heading font-bold text-text"
                numberOfLines={2}
                maxFontSizeMultiplier={MAX_FONT_SCALE}
              >
                {node.name}
              </Text>
              {Boolean(node.subtitle) && (
                <Text className="text-caption text-text-muted" numberOfLines={1}>
                  {node.subtitle}
                </Text>
              )}
            </View>
          </View>
          <Text className="text-caption text-text-muted">
            {node.childLabel
              ? `No ${node.childLabel.toLowerCase()} recorded against this yet.`
              : 'Nothing below this level yet.'}
          </Text>
        </View>
      ) : (
        <View className="overflow-hidden rounded-xl border border-border bg-background">
          {node.children.map((child, index) => (
            <ChildRow
              key={child.id}
              node={child}
              first={index === 0}
              onPress={() =>
                router.push({ pathname: '/organisation/[id]', params: { id: child.id } })
              }
            />
          ))}
        </View>
      )}
    </View>
  );
}
