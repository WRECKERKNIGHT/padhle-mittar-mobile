import { router } from "expo-router";
import { useState } from "react";
import { CloudSyncCard } from "@/components/CloudSyncCard";
import { Alert, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { examBySlug } from "@/lib/content";
import { planDone } from "@/lib/planner";
import { useApp } from "@/state/app-store";
import { colors, radius, spacing } from "@/theme";
import { ActionButton, AppHeader, Card, Metric, Pill, ProgressTrack, Screen, SectionTitle } from "@/components/ui";

const goals = ["top-1", "top-5", "top-10", "top-20", "improve"];

export default function ProfileScreen() {
  const { profile, planner, notes, attempts, answerLog, mockResults, xp, streak, bestStreak, updateProfile, resetAll } = useApp();
  const [name, setName] = useState(profile?.name ?? "");
  const exam = profile ? examBySlug(profile.exam) : undefined;
  const overall = planner ? planDone(planner) : { done: 0, total: 0, percent: 0 };
  const attemptValues = Object.values(attempts);
  const clean = attemptValues.filter((item) => item.tries > 0 && item.correct / item.tries >= 0.8).length;
  const accuracy = answerLog.length ? Math.round((answerLog.filter((item) => item.correct).length / answerLog.length) * 100) : 0;
  const lastMock = mockResults[0];

  const save = () => {
    if (!profile) return;
    updateProfile({ ...profile, name: name.trim() || profile.name });
  };

  const reset = () => {
    Alert.alert("Reset this desk?", "This clears your local plan, progress, notes and answers on this device.", [
      { text: "Keep my data", style: "cancel" },
      {
        text: "Reset",
        style: "destructive",
        onPress: () => {
          resetAll();
          router.replace("/");
        },
      },
    ]);
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <AppHeader eyebrow="Your corner" title="You, in progress." subtitle="Private, local, and built for steady work." />

        <Card tone="lime">
          <View style={styles.identity}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{profile?.name?.[0]?.toUpperCase() ?? "P"}</Text>
            </View>
            <View style={styles.identityCopy}>
              <Text style={styles.name}>{profile?.name ?? "Student"}</Text>
              <Text style={styles.meta}>{profile?.klass ?? "—"} · {exam?.name ?? "Exam not set"}</Text>
              <Text style={styles.status}>{profile?.status ?? "Ready to start"}</Text>
            </View>
          </View>
        </Card>

        <CloudSyncCard />

        <View style={styles.metrics}>
          <Card style={styles.metricCard}>
            <Metric label="XP" value={`${xp}`} note="earned honestly" />
          </Card>
          <Card style={styles.metricCard}>
            <Metric label="Streak" value={`${streak}d`} note={`best ${bestStreak}d`} />
          </Card>
          <Card style={styles.metricCard}>
            <Metric label="Accuracy" value={`${accuracy}%`} note="all answers" />
          </Card>
        </View>

        <Card>
          <SectionTitle title="Progress" action={<Pill label={`${overall.percent}%`} tone="lime" />} />
          <ProgressTrack value={overall.percent} />
          <View style={styles.progressRows}>
            <Text style={styles.progressRow}>Plan blocks cleared <Text style={styles.progressValue}>{overall.done}/{overall.total}</Text></Text>
            <Text style={styles.progressRow}>Comfortable questions <Text style={styles.progressValue}>{clean}</Text></Text>
            <Text style={styles.progressRow}>Notes saved <Text style={styles.progressValue}>{notes.length}</Text></Text>
            <Text style={styles.progressRow}>Mocks taken <Text style={styles.progressValue}>{mockResults.length}</Text></Text>
          </View>
          {lastMock ? (
            <View style={styles.lastMock}>
              <Pill label="Last mock" tone="violet" />
              <Text style={styles.lastMockText}>{lastMock.correct} correct · {lastMock.wrong} wrong · {lastMock.score}/{lastMock.maxScore}</Text>
            </View>
          ) : null}
        </Card>

        <Card>
          <SectionTitle title="Profile details" />
          <Text style={styles.label}>Display name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Your name"
            placeholderTextColor={colors.paper3}
            style={styles.input}
            accessibilityLabel="Display name"
          />
          <ActionButton label="Save name" icon="save-outline" compact onPress={save} />
          <Text style={styles.label}>Goal</Text>
          <View style={styles.chips}>
            {goals.map((goal) => (
              <Pill key={goal} label={goal.replace("top-", "Top ")} tone={profile?.targetPercentile === goal ? "lime" : "muted"} />
            ))}
          </View>
          <Text style={styles.help}>Goal changes the practice mix. It never turns into a public comparison.</Text>
        </Card>

        <Card>
          <SectionTitle title="Local and calm" />
          <Text style={styles.help}>Plan, notes, answers and mock scores stay local first, with optional account sync. Opening a study pack uses your browser, and no screen or keystroke capture is used.</Text>
          <View style={styles.assistant}>
            <Pill label="TOOLBAR ASSISTANT READY FOR MAC" tone="violet" />
            <Text style={styles.assistantText}>On macOS the same study-only assistant can answer using your plan and progress after you grant explicit permission.</Text>
          </View>
        </Card>

        <Card style={styles.danger}>
          <SectionTitle title="Start over" />
          <Text style={styles.help}>If the plan no longer fits, reset and rebuild from the first screen.</Text>
          <ActionButton label="Reset local data" icon="trash-outline" variant="secondary" compact onPress={reset} />
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 20,
    paddingBottom: 32,
    gap: spacing.md,
  },
  identity: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 20,
    backgroundColor: colors.ink,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: colors.lime,
    fontSize: 24,
    fontWeight: "900",
  },
  identityCopy: {
    flex: 1,
    gap: 3,
  },
  name: {
    color: colors.ink,
    fontSize: 22,
    fontWeight: "900",
  },
  meta: {
    color: "rgba(11,11,12,0.7)",
    fontSize: 12,
    fontWeight: "700",
  },
  status: {
    color: "rgba(11,11,12,0.62)",
    fontSize: 11,
    fontWeight: "700",
  },
  metrics: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  metricCard: {
    padding: spacing.md,
    flex: 1,
  },
  progressRows: {
    gap: 8,
    marginTop: spacing.md,
  },
  progressRow: {
    color: colors.paper2,
    fontSize: 13,
  },
  progressValue: {
    color: colors.paper,
    fontWeight: "900",
  },
  lastMock: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: "rgba(242,237,228,0.08)",
  },
  lastMockText: {
    color: colors.paper2,
    fontSize: 12,
    fontWeight: "700",
  },
  label: {
    color: colors.paper2,
    fontSize: 12,
    fontWeight: "700",
    marginTop: spacing.md,
    marginBottom: 8,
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
    marginBottom: spacing.sm,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  help: {
    color: colors.paper3,
    fontSize: 12,
    lineHeight: 18,
    marginTop: spacing.sm,
  },
  assistant: {
    gap: 8,
    marginTop: spacing.md,
  },
  assistantText: {
    color: colors.paper2,
    fontSize: 12,
    lineHeight: 18,
  },
  danger: {
    borderColor: "rgba(255,107,107,0.28)",
  },
});
