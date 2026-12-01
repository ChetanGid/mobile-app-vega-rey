/**
 * The path back up the organisation tree.
 *
 * Each level is a real route, so a crumb navigates with `router.dismissTo`,
 * not `push`. dismissTo pops the stack back to that screen if it is already in
 * it — pushing would instead stack a second copy of a screen you are trying to
 * return to, and the back button would then walk you down the tree again.
 *
 * The last crumb is where you are, so it is a label and not a button.
 */
import { router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useResponsive } from '@/theme/responsive';
import type { OrgNode } from '@/types';

export function OrgBreadcrumbs({ trail }: { trail: OrgNode[] }) {
  const r = useResponsive();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      // The trail grows rightwards past the screen edge at depth; opening at
      // the end keeps the level you are actually on in view.
      contentContainerStyle={{ alignItems: 'center', gap: 4, paddingRight: r.gutter }}
    >
      {trail.map((node, index) => {
        const isLast = index === trail.length - 1;
        // "Org" rather than "Organisation": the root crumb is repeated on every
        // level and the full word crowds out the levels that matter.
        const label = index === 0 ? 'Org' : node.name;

        return (
          <View key={node.id} className="flex-row items-center" style={{ gap: 4 }}>
            {isLast ? (
              <View
                className="rounded-md bg-primary-soft"
                style={{ paddingHorizontal: 8, paddingVertical: 5 }}
              >
                <Text
                  className="text-caption font-bold text-primary-strong"
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.1}
                >
                  {label}
                </Text>
              </View>
            ) : (
              <Pressable
                accessibilityRole="link"
                accessibilityLabel={`Back to ${label}`}
                onPress={() =>
                  index === 0
                    ? router.dismissTo('/organisation')
                    : router.dismissTo({
                        pathname: '/organisation/[id]',
                        params: { id: node.id },
                      })
                }
                hitSlop={6}
                className="rounded-md active:opacity-60"
                style={{ paddingHorizontal: 8, paddingVertical: 5, minHeight: 32 }}
              >
                <Text
                  className="text-caption font-semibold text-text-muted"
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.1}
                >
                  {label}
                </Text>
              </Pressable>
            )}

            {!isLast && (
              <Text
                accessibilityElementsHidden
                importantForAccessibility="no"
                className="text-caption text-text-subtle"
              >
                ›
              </Text>
            )}
          </View>
        );
      })}
    </ScrollView>
  );
}
