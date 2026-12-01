/**
 * Compose a request to another department.
 *
 * Replaces the Team screen's old behaviour, which created a request
 * immediately with the hardcoded subject "Request from Technology & AI".
 *
 * Your own department is not offered: a request to yourself is not a thing,
 * so it is filtered out rather than shown and rejected on submit.
 *
 * Submit stays enabled-looking but blocked with a stated reason rather than
 * being disabled silently — a dead button with no explanation is the worse
 * failure.
 */
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { Button, Input } from '@/components/ui';
import { colors } from '@/theme';
import { MAX_FONT_SCALE, useResponsive } from '@/theme/responsive';
import type { Department, RequestInput } from '@/types';

const MAX_SUBJECT = 80;

export function RequestForm({
  departments,
  onSubmit,
  isSubmitting = false,
}: {
  departments: Department[];
  onSubmit: (input: RequestInput) => void;
  isSubmitting?: boolean;
}) {
  const r = useResponsive();
  const [departmentId, setDepartmentId] = useState<string | null>(null);
  const [subject, setSubject] = useState('');
  const [details, setDetails] = useState('');

  const options = departments.filter((department) => !department.isYours);
  const trimmed = subject.trim();
  const tooLong = subject.length > MAX_SUBJECT;
  const canSubmit = departmentId !== null && trimmed.length > 0 && !tooLong;

  const blockedReason = (() => {
    if (departmentId === null && trimmed.length === 0) {
      return 'Choose a department and write a subject.';
    }
    if (departmentId === null) return 'Choose a department.';
    if (tooLong) return `Keep the subject under ${MAX_SUBJECT} characters.`;
    return 'Write a subject.';
  })();

  return (
    <View style={{ gap: r.sectionGap }}>
      <View style={{ gap: 10 }}>
        <Text className="text-micro font-semibold uppercase text-text-muted">
          To which department
        </Text>
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel="Destination department"
          className="overflow-hidden rounded-xl border border-border bg-background"
        >
          {options.map((department, index) => {
            const selected = departmentId === department.id;
            return (
              <Pressable
                key={department.id}
                accessibilityRole="radio"
                accessibilityState={{ selected, checked: selected }}
                accessibilityLabel={department.name}
                onPress={() => setDepartmentId(department.id)}
                disabled={isSubmitting}
                className={`flex-row items-center active:opacity-70 ${
                  index > 0 ? 'border-t border-border' : ''
                } ${selected ? 'bg-surface' : ''}`}
                style={{
                  gap: 12,
                  paddingHorizontal: r.cardPadding,
                  paddingVertical: 10,
                  minHeight: 60,
                }}
              >
                <View
                  className="items-center justify-center rounded-full"
                  style={{
                    width: 20,
                    height: 20,
                    borderWidth: 2,
                    borderColor: selected ? colors.primaryStrong : colors.borderStrong,
                  }}
                >
                  {selected && (
                    <View
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: 999,
                        backgroundColor: colors.primaryStrong,
                      }}
                    />
                  )}
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text
                    className={`text-body text-text ${selected ? 'font-semibold' : ''}`}
                    numberOfLines={2}
                    maxFontSizeMultiplier={MAX_FONT_SCALE}
                  >
                    {department.name}
                  </Text>
                  <Text className="text-caption text-text-muted" numberOfLines={1}>
                    Leader · {department.leader}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={{ gap: 6 }}>
        <Input
          label="Subject"
          value={subject}
          onChangeText={setSubject}
          placeholder="API access for the billing export"
          editable={!isSubmitting}
          error={tooLong ? `Too long by ${subject.length - MAX_SUBJECT}` : undefined}
        />
        <Text className="text-caption text-text-muted">
          {subject.length} / {MAX_SUBJECT}
        </Text>
      </View>

      <View style={{ gap: 6 }}>
        <Text className="text-caption text-text-muted">Details</Text>
        <TextInput
          accessibilityLabel="Details"
          value={details}
          onChangeText={setDetails}
          placeholder="What do you need, and by when?"
          placeholderTextColor={colors.textMuted}
          editable={!isSubmitting}
          multiline
          className="rounded-md border border-border bg-background text-body text-text"
          style={{ minHeight: 96, paddingHorizontal: 12, paddingVertical: 10 }}
        />
        <Text className="text-caption text-text-muted">
          Optional. The receiving department sees this with the request.
        </Text>
      </View>

      <View style={{ gap: 10 }}>
        <Button
          label="Send request"
          onPress={() => {
            if (!canSubmit || departmentId === null) return;
            onSubmit({
              departmentId,
              subject: trimmed,
              details: details.trim() || undefined,
            });
          }}
          loading={isSubmitting}
          disabled={!canSubmit || isSubmitting}
        />
        {!canSubmit && (
          <Text className="text-caption text-text-muted" style={{ textAlign: 'center' }}>
            {blockedReason}
          </Text>
        )}
      </View>
    </View>
  );
}
