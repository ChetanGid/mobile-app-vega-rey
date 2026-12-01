/**
 * Login route. Thin by design: all state, validation and submit logic lives
 * in useLoginForm — this file only lays out the form.
 *
 * Layout notes (deliberate):
 *  - The scroll container uses an explicit `contentContainerStyle` object
 *    rather than `contentContainerClassName`. NativeWind v5 is a release
 *    candidate; plain style objects remove it as a variable for layout.
 *  - Centring is done with `flexGrow: 1` + `justifyContent: 'center'` on the
 *    CONTENT CONTAINER, never `justify-center` on the ScrollView itself. The
 *    latter clips its own overflow at both ends once the keyboard opens, which
 *    hid the heading and the submit button. This way the form centres on a
 *    tall screen and scrolls normally on a short one.
 *  - The form is capped and centred horizontally, so it does not stretch into
 *    an unreadable 900dp-wide line on a tablet or in landscape.
 *  - AuthBackground is a SIBLING beneath the form rather than a parent with a
 *    backgroundColor, because the artwork has to reach all four edges of the
 *    screen — including behind the safe-area insets. An absolutely-filled
 *    child of SafeAreaView is laid out inside its padding, so the inset strips
 *    would have shown bare colour above and below the artwork.
 *  - Fields use tone="plain": on the tinted background the default cream fill
 *    and light border both disappear into the artwork.
 */
import { Link } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AuthBackground } from "@/components/auth";
import { Button, Input } from "@/components/ui";
import { useKeyboardHeight } from "@/hooks/useKeyboardHeight";
import { useLoginForm } from "@/hooks/useLoginForm";
import { MAX_FONT_SCALE, useResponsive } from "@/theme/responsive";
import { colors } from "@/theme";

const FORM_MAX_WIDTH = 420;

export default function LoginScreen() {
  const r = useResponsive();
  const keyboardHeight = useKeyboardHeight();
  const {
    email,
    password,
    errors,
    isSubmitting,
    onChangeEmail,
    onChangePassword,
    submit,
  } = useLoginForm();

  return (
    <View style={{ flex: 1, backgroundColor: colors.canvasSoft }}>
      <AuthBackground />

      {/* style, not className: SafeAreaView is third-party, so NativeWind does
          not process its className on native and `flex-1` would be dropped,
          collapsing the form to zero height. See src/components/ui/Screen.tsx.
          No backgroundColor: it would paint over AuthBackground. */}
      <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
        {/*
          Padded by hand rather than with KeyboardAvoidingView, which does not
          move anything on Android under edge-to-edge — the window no longer
          resizes, so it measures no change and pads by nothing. See the note
          in app/chat.tsx and src/hooks/useKeyboardHeight.ts.
        */}
        <View
          style={{
            flex: 1,
            // Keyboard + bottom inset: Android measures the keyboard from the
            // top of the navigation bar, and this view runs behind it. See the
            // longer note in app/chat.tsx.
            paddingBottom: keyboardHeight > 0 ? keyboardHeight + r.insetBottom : 0,
          }}
        >
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{
              flexGrow: 1,
              justifyContent: "center",
              paddingHorizontal: r.gutter,
              paddingVertical: r.sectionGap + 8,
            }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {/* Width cap on an inner View, not the content container. */}
            <View
              style={{
                width: "100%",
                maxWidth: Math.min(FORM_MAX_WIDTH, r.width),
                alignSelf: "center",
                gap: r.isShort ? 14 : 20,
              }}
            >
              <View style={{ gap: 4 }}>
                <Text
                  className="text-title font-bold text-text"
                  maxFontSizeMultiplier={MAX_FONT_SCALE}
                >
                  Sign In
                </Text>
                <Text
                  className="text-body text-text-muted"
                  maxFontSizeMultiplier={MAX_FONT_SCALE}
                >
                  Welcome back to Mobile App Vega Rey.
                </Text>
              </View>

              <Input
                label="Email"
                tone="plain"
                value={email}
                onChangeText={onChangeEmail}
                error={errors.email}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                autoComplete="email"
                textContentType="emailAddress"
                returnKeyType="next"
                editable={!isSubmitting}
                placeholder="you@example.com"
              />

              <Input
                label="Password"
                tone="plain"
                value={password}
                onChangeText={onChangePassword}
                error={errors.password}
                secureTextEntry
                autoCapitalize="none"
                autoComplete="current-password"
                textContentType="password"
                returnKeyType="go"
                onSubmitEditing={() => void submit()}
                editable={!isSubmitting}
                placeholder="••••••••"
              />

              {Boolean(errors.form) && (
                <View
                  accessibilityRole="alert"
                  className="rounded-md border border-danger bg-background"
                  style={{ padding: 12 }}
                >
                  <Text className="text-body text-danger">{errors.form}</Text>
                </View>
              )}

              <Button
                label="Sign In"
                onPress={() => void submit()}
                loading={isSubmitting}
                disabled={isSubmitting}
              />

              {/* Link is from expo-router — third-party, so style, not className. */}
              <Link
                href="/(auth)/register"
                style={{
                  textAlign: "center",
                  fontSize: 15,
                  lineHeight: 22,
                  color: colors.primary,
                }}
              >
                Create an Account
              </Link>
            </View>
          </ScrollView>
        </View>
      </SafeAreaView>
    </View>
  );
}
