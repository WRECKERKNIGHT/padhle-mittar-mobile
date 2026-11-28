import { router } from "expo-router";
import { useMemo } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from "react-native";
import { examBySlug, exams } from "@/lib/content";
import { planDone, planForToday } from "@/lib/planner";
import type { PlanBlock } from "@/lib/types";
import { planKindColor, planKindLabel, daysUntil, formatExamDate, percent } from "@/utils";
import { useApp } from "@/state/app-store";
import { colors, spacing } from "@/theme";
import { ActionButton, AppHeader, Card, EmptyState, Metric, Pill, ProgressTrack, Screen, SectionTitle } from "@/components/ui";

export default function TodayScreen() {
  const { profile, planner, answerLog, mistakes, streak, xp, togglePlanBlock } = useApp();
  const { width } = useWindowDimensions();
  const maxWidth = Math.min(width - 32, 720);
  const exam = useMemo(() => (profile ? examBySlug(profile.exam) : undefined) ?? exams[0], [profile]);
  const today = planForToday(planner);
  const overall = planner ? planDone(planner) : { done: 0, total: 0, percent: 0 };
  const dayDone = today?.blocks.filter((block) => block.done).length ?? 0;
  const dayPercent = percent(dayDone, today?.blocks.length ?? 0);
  const remaining = daysUntil(exam.date);
  const recentCorrect = answerLog.slice(0, 20).filter((entry) => entry.correct).length;
  const recentAccuracy = percent(recentCorrect, Math.min(20, answerLog.length));

  return (
    <Screen>
      <ScrollView contentContainerStyle={[styles.content, { maxWidth }]} showsVerticalScrollIndicator={false}>
        <AppHeader
          eyebrow={exam.short}
          title={`Namaste, ${profile?.name?.split(" ")[0] ?? "Bhai"}.`}
          subtitle="Small steps, done daily. Your desk is ready."
          right={
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{profile?.name?.[0]?.toUpperCase() ?? "P"}</Text>
            </View>
          }
        />

        <Card tone="lime" style={styles.hero}>
          <View style={styles.heroRow}>
            <View style={styles.heroCopy}>
              <Pill label="NEXT EXAM" />
              <Text style={styles.heroTitle}>{exam.short}</Text>
              <Text style={styles.heroDate}>{formatExamDate(exam.date)}</Text>
            </View>
            <View style={styles.countdown}>
              <Text style={styles.countdownValue}>{remaining === null ? "—" : remaining}</Text>
              <Text style={styles.countdownLabel}>days</Text>
            </View>
          </View>
          <View style={styles.heroDivider} />
          <Text style={styles.heroNote}>{exam.blurb}</Text>
        </Card>

        <View style={styles.metrics}>
          <Card style={styles.metricCard}>
            <Metric label="Streak" value={`${streak}d`} note="kind, not forced" />
          </Card>
          <Card style={styles.metricCard}>
            <Metric label="XP" value={`${xp}`} note="from honest work" />
          </Card>
          <Card style={styles.metricCard}>
            <Metric label="Recent" value={`${recentAccuracy}%`} note="last 20 answers" />
          </Card>
        </View>

        <Card>
          <SectionTitle title="Today's desk" action={<Pill label={`${dayDone}/${today?.blocks.length ?? 0} done`} tone={dayPercent === 100 ? "lime" : "muted"} />} />
          {today ? (
            <>
              <ProgressTrack value={dayPercent} />
              <View style={styles.blocks}>
                {today.blocks.map((block) => (
                  <PlanBlockRow key={block.id} block={block} onToggle={() => togglePlanBlock(today.id, block.id)} />
                ))}
              </View>
            </>
          ) : (
            <EmptyState
              title="No plan on this desk yet"
              body="Build a plan once and the app will show the right blocks every day."
              action={<ActionButton label="Open planner" icon="calendar-outline" compact onPress={() => router.push("/planner")} />}
            />
          )}
        </Card>

        <Card style={styles.decisionCard}>
          <SectionTitle title="What now?" />
          <Text style={styles.decisionText}>
            {mistakes.length > 0
              ? `${mistakes.length} questions need a second look. Clear two correct answers and they leave the mistake list.`
              : "Nothing is stuck. Take a quick set, or revise one chapter from the plan."}
          </Text>
          <View style={styles.actions}>
            <ActionButton label="Quick practice" icon="flash" compact onPress={() => router.push({ pathname: "/practice-session", params: { mode: "quick" } })} />
            <ActionButton label="Fix mistakes" icon="refresh-outline" variant="secondary" compact onPress={() => router.push({ pathname: "/practice-session", params: { mode: "mistakes" } })} />
          </View>
        </Card>

        <Card>
          <SectionTitle title="Weekly arc" action={<Pill label={`${overall.percent}% complete`} />} />
          <ProgressTrack value={overall.percent} color={colors.violet} />
          <Text style={styles.arcNote}>
            {overall.done} of {overall.total} blocks cleared across the week. Rest blocks are not counted as work.
          </Text>
          <View style={styles.actions}>
            <ActionButton label="Adjust plan" icon="options-outline" variant="secondary" compact onPress={() => router.push("/planner")} />
            <ActionButton label="Study pack" icon="document-text-outline" variant="secondary" compact onPress={() => router.push("/library")} />
          </View>
        </Card>
      </ScrollView>
    </Screen>
  );
}

function PlanBlockRow({ block, onToggle }: { block: PlanBlock; onToggle: () => void }) {
  const color = planKindColor(block.kind);
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: block.done }}
      onPress={onToggle}
      style={({ pressed }) => [styles.block, pressed && styles.blockPressed]}
    >
      <View style={[styles.blockMark, { borderColor: color }, block.done && { backgroundColor: color }]}>
        {block.done ? <Text style={styles.check}>✓</Text> : null}
      </View>
      <View style={styles.blockBody}>
        <Text style={[styles.blockTitle, block.done && styles.blockDone]}>{block.title}</Text>
        <View style={styles.blockMeta}>
          <Pill label={planKindLabel[block.kind]} tone={block.kind === "mock" ? "tangerine" : block.kind === "lecture" ? "ocean" : "muted"} />
          <Text style={styles.blockMinutes}>{block.minutes} min</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: {
    width: "100%",
    alignSelf: "center",
    padding: 20,
    paddingBottom: 32,
    gap: spacing.md,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 16,
    backgroundColor: colors.lime,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: "900",
  },
  hero: {
    backgroundColor: colors.lime,
    borderColor: "transparent",
  },
  heroRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  heroCopy: {
    flex: 1,
    gap: 6,
  },
  heroTitle: {
    color: colors.ink,
    fontSize: 26,
    fontWeight: "900",
  },
  heroDate: {
    color: "rgba(11,11,12,0.68)",
    fontSize: 13,
    fontWeight: "700",
  },
  countdown: {
    alignItems: "center",
    minWidth: 66,
  },
  countdownValue: {
    color: colors.ink,
    fontSize: 42,
    lineHeight: 44,
    fontWeight: "900",
  },
  countdownLabel: {
    color: "rgba(11,11,12,0.7)",
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  heroDivider: {
    height: 1,
    backgroundColor: "rgba(11,11,12,0.18)",
    marginVertical: spacing.md,
  },
  heroNote: {
    color: "rgba(11,11,12,0.74)",
    fontSize: 13,
    lineHeight: 19,
  },
  metrics: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  metricCard: {
    padding: spacing.md,
    flex: 1,
  },
  blocks: {
    gap: 10,
    marginTop: spacing.md,
  },
  block: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(242,237,228,0.07)",
  },
  blockPressed: {
    opacity: 0.6,
  },
  blockMark: {
    width: 22,
    height: 22,
    borderRadius: 8,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  check: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: "900",
  },
  blockBody: {
    flex: 1,
    gap: 7,
  },
  blockTitle: {
    color: colors.paper,
    fontSize: 15,
    fontWeight: "700",
    lineHeight: 21,
  },
  blockDone: {
    color: colors.paper3,
    textDecorationLine: "line-through",
  },
  blockMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  blockMinutes: {
    color: colors.paper3,
    fontSize: 12,
    fontWeight: "700",
  },
  decisionCard: {
    backgroundColor: colors.ink3,
  },
  decisionText: {
    color: colors.paper2,
    fontSize: 14,
    lineHeight: 21,
  },
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: spacing.md,
  },
  arcNote: {
    color: colors.paper3,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 10,
  },
});
