/** Small status/priority pill. Tone drives colour; content is just a label. */
import { Text, View } from 'react-native';

export type BadgeTone = 'neutral' | 'primary' | 'success' | 'danger' | 'info';

const TONE: Record<BadgeTone, { box: string; label: string }> = {
  neutral: { box: 'bg-surface-strong', label: 'text-text-muted' },
  primary: { box: 'bg-primary-soft', label: 'text-primary-strong' },
  success: { box: 'bg-success-soft', label: 'text-success' },
  danger: { box: 'bg-danger-soft', label: 'text-danger' },
  info: { box: 'bg-info-soft', label: 'text-info' },
};

export function Badge({
  label,
  tone = 'neutral',
  dot = false,
}: {
  label: string;
  tone?: BadgeTone;
  dot?: boolean;
}) {
  const t = TONE[tone];
  return (
    <View
      className={`flex-row items-center rounded-full ${t.box}`}
      style={{ paddingHorizontal: 8, paddingVertical: 3, gap: 5 }}
    >
      {dot && (
        <View
          className={tone === 'success' ? 'bg-success' : 'bg-primary'}
          style={{ width: 6, height: 6, borderRadius: 3 }}
        />
      )}
      <Text className={`text-micro font-semibold uppercase ${t.label}`}>{label}</Text>
    </View>
  );
}
