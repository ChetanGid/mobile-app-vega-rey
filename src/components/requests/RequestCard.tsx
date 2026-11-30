/**
 * One department request.
 *
 * The actions differ by direction, not just by status: an incoming request is
 * yours to answer, an outgoing one is only yours to chase. Status is shown with
 * a worded badge rather than a colour, so "accepted" and "declined" do not rely
 * on green vs red.
 */
import { Text, View } from 'react-native';
import { Badge, Button, type BadgeTone } from '@/components/ui';
import { formatRelative } from '@/lib/format';
import { MAX_FONT_SCALE, useResponsive } from '@/theme/responsive';
import type { DepartmentRequest, RequestStatus } from '@/types';

const STATUS: Record<RequestStatus, { label: string; tone: BadgeTone }> = {
  pending: { label: 'Pending', tone: 'primary' },
  accepted: { label: 'Accepted', tone: 'success' },
  declined: { label: 'Declined', tone: 'danger' },
};

export function RequestCard({
  request,
  onRespond,
  isResponding = false,
}: {
  request: DepartmentRequest;
  onRespond: (status: Exclude<RequestStatus, 'pending'>) => void;
  isResponding?: boolean;
}) {
  const r = useResponsive();
  const status = STATUS[request.status];
  const isIncoming = request.direction === 'incoming';
  const isPending = request.status === 'pending';

  const meta = isIncoming
    ? `${request.requesterName} · ${formatRelative(request.createdAt)}`
    : `Sent ${formatRelative(request.createdAt)}`;

  return (
    <View
      className="rounded-xl border border-border bg-background"
      style={{ padding: r.cardPadding, gap: r.gap }}
    >
      <View className="flex-row items-start" style={{ gap: 10 }}>
        <View style={{ flex: 1, gap: 4 }}>
          <Text className="text-micro font-semibold uppercase text-text-muted">
            {isIncoming ? 'From' : 'To'}
          </Text>
          <Text
            className="text-body font-semibold text-text"
            numberOfLines={2}
            maxFontSizeMultiplier={MAX_FONT_SCALE}
          >
            {request.departmentName}
          </Text>
        </View>
        <Badge label={status.label} tone={status.tone} />
      </View>

      <Text className="text-body text-text" numberOfLines={3} maxFontSizeMultiplier={MAX_FONT_SCALE}>
        {request.subject}
      </Text>

      <Text className="text-caption text-text-muted" numberOfLines={1}>
        {meta}
      </Text>

      {isIncoming && isPending && (
        <View style={{ flexDirection: r.widthClass === 'compact' ? 'column' : 'row', gap: 10 }}>
          <View style={{ flex: r.widthClass === 'compact' ? undefined : 1 }}>
            <Button
              label="Accept"
              onPress={() => onRespond('accepted')}
              disabled={isResponding}
            />
          </View>
          <View style={{ flex: r.widthClass === 'compact' ? undefined : 1 }}>
            <Button
              label="Decline"
              variant="secondary"
              onPress={() => onRespond('declined')}
              disabled={isResponding}
            />
          </View>
        </View>
      )}

      {!isIncoming && isPending && (
        <Button label="Send a reminder" variant="secondary" onPress={() => {}} />
      )}
    </View>
  );
}
