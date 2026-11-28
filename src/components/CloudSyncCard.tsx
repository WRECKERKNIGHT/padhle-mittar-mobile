import { StyleSheet, Text, TextInput, View } from "react-native";
import { ActionButton, Card, Pill, SectionTitle } from "@/components/ui";
import { useCloudSync } from "@/state/cloud-sync";
import { colors, radius, spacing } from "@/theme";

export function CloudSyncCard() {
  const sync = useCloudSync();
  const statusLabel = !sync.configured ? "Local only" : !sync.session ? "Not signed in" : sync.status;

  return (
    <Card>
      <SectionTitle title="Account & cloud save" action={<Pill label={statusLabel} tone={sync.session ? "lime" : "muted"} />} />
      <Text style={styles.copy}>
        Sign in once and your plan, notes, answers and mock scores save to this account automatically. Local desk stays if you sign out.
      </Text>

      {!sync.configured ? (
        <Text style={styles.help}>Cloud save is not configured in this build.</Text>
      ) : !sync.session ? (
        <View style={styles.form}>
          <TextInput
            value={sync.email}
            onChangeText={sync.setEmail}
            placeholder="you@example.com"
            placeholderTextColor={colors.paper3}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            editable={!sync.otpSent && sync.busy === "idle"}
            style={styles.input}
            accessibilityLabel="Email for sign-in"
          />
          {sync.otpSent ? (
            <TextInput
              value={sync.code}
              onChangeText={sync.setCode}
              placeholder="6-digit code"
              placeholderTextColor={colors.paper3}
              keyboardType="numeric"
              autoCapitalize="none"
              autoComplete="one-time-code"
              maxLength={6}
              editable={sync.busy === "idle"}
              style={styles.input}
              accessibilityLabel="Email verification code"
            />
          ) : null}
          <ActionButton
            label={sync.busy === "sending" ? "Sending..." : sync.busy === "verifying" ? "Checking..." : sync.otpSent ? "Verify code" : "Send email code"}
            icon={sync.otpSent ? "checkmark-circle-outline" : "mail-outline"}
            disabled={sync.busy !== "idle" || !sync.email.trim()}
            compact
            onPress={() => void (sync.otpSent ? sync.verifyCode() : sync.sendCode())}
          />
        </View>
      ) : (
        <View style={styles.signedIn}>
          <Text style={styles.email}>{sync.session.user.email ?? "Signed in"}</Text>
          <View style={styles.actions}>
            <ActionButton
              label={sync.status === "saving" ? "Saving..." : "Sync now"}
              icon="refresh-outline"
              compact
              disabled={sync.status === "saving"}
              onPress={() => void sync.syncNow()}
            />
            <ActionButton
              label="Sign out"
              icon="log-out-outline"
              variant="secondary"
              compact
              disabled={sync.busy !== "idle"}
              onPress={() => void sync.signOut()}
            />
          </View>
        </View>
      )}

      {sync.authError ? <Text style={styles.error}>{sync.authError}</Text> : null}
      {sync.message ? <Text style={styles.message}>{sync.message}</Text> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  copy: {
    color: colors.paper2,
    fontSize: 12,
    lineHeight: 18,
    marginTop: spacing.sm,
  },
  help: {
    color: colors.paper3,
    fontSize: 12,
    lineHeight: 18,
    marginTop: spacing.sm,
  },
  form: {
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  input: {
    minHeight: 44,
    borderRadius: radius.md,
    backgroundColor: colors.ink3,
    borderWidth: 1,
    borderColor: colors.ink4,
    color: colors.paper,
    paddingHorizontal: spacing.md,
    fontSize: 15,
  },
  signedIn: {
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  email: {
    color: colors.paper,
    fontSize: 14,
    fontWeight: "800",
  },
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  message: {
    color: colors.ocean,
    fontSize: 12,
    lineHeight: 18,
    marginTop: spacing.sm,
  },
  error: {
    color: colors.danger,
    fontSize: 12,
    lineHeight: 18,
    marginTop: spacing.sm,
  },
});
