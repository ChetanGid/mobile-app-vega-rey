/**
 * Activity detail route. Reads the id from the URL, loads it with useActivity,
 * and saves edits with useUpdateActivity.
 * TODO: build out the edit form as a component in src/components/activities.
 *
 * Padding comes from useResponsive, and the action sits above the tab bar plus
 * the system inset rather than on top of them.
 */
import { useLocalSearchParams } from "expo-router";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { Button, Card } from "@/components/ui";
import { useActivity, useUpdateActivity } from "@/hooks";
import { formatDateTime } from "@/lib/format";
import { colors } from "@/theme";
import { useResponsive } from "@/theme/responsive";

export default function ActivityDetailScreen() {
  const r = useResponsive();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: activity, isPending, error } = useActivity(id);
  const update = useUpdateActivity();

  if (isPending) {
    return (
      <View
        className="flex-1 items-center justify-center bg-canvas"
        style={{ padding: r.gutter, paddingBottom: r.tabBarHeight }}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (error || !activity) {
    return (
      <View
        className="flex-1 items-center justify-center bg-canvas"
        style={{ padding: r.gutter, paddingBottom: r.tabBarHeight }}
      >
        <Text className="text-center text-body text-danger">
          {error?.message ?? "Activity not found"}
        </Text>
      </View>
    );
  }

  return (
    <ScrollView
      className="flex-1 bg-canvas"
      contentContainerStyle={{
        padding: r.gutter,
        paddingBottom: r.scrollBottom,
        alignItems: "center",
      }}
    >
      <View style={{ width: "100%", maxWidth: r.maxWidth, gap: r.gap + 4 }}>
        <Card>
          <Text className="text-heading font-semibold text-text">
            {activity.title}
          </Text>
          {Boolean(activity.description) && (
            <Text className="text-body text-text-muted">
              {activity.description}
            </Text>
          )}
          <Text className="text-caption text-text-muted">
            Updated {formatDateTime(activity.updatedAt)}
          </Text>
        </Card>
        <Button
          label="Mark as done"
          onPress={() =>
            update.mutate({ id: activity.id, input: { status: "done" } })
          }
          loading={update.isPending}
          disabled={activity.status === "done"}
        />
      </View>
    </ScrollView>
  );
}
