import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { examBySlug, exams } from "@/lib/content";
import { buildSession, type PracticeMode } from "@/lib/practice-engine";
import { publishedQuestions } from "@/lib/question-bank";
import type { Difficulty } from "@/lib/types";
import { useApp } from "@/state/app-store";
import { colors, spacing } from "@/theme";
import { ActionButton, AppHeader, Card, Metric, Screen, SectionTitle, Segmented } from "@/components/ui";

const modes: PracticeMode[] = ["daily", "quick", "mistakes", "weak"];
const difficulties: (Difficulty | "All")[] = ["All", "easy", "medium", "hard"];
const counts = [5, 10, 15, 20];

export default function PracticeScreen() {
  const { profile, attempts, mistakes, answerLog } = useApp();
  const [mode, setMode] = useState<PracticeMode>("daily");
  const [difficulty, setDifficulty] = useState<Difficulty | "All">("All");
  const [subject, setSubject] = useState("All");
  const [count, setCount] = useState(10);
  const [pyqOnly, setPyqOnly] = useState(true);
  const [notice, setNotice] = useState("");

  const exam = useMemo(() => (profile ? examBySlug(profile.exam) : undefined) ?? exams[0], [profile]);
  const subjects = useMemo(() => ["All", ...exam.subjects], [exam]);
  const recentCorrect = answerLog.slice(0, 30).filter((entry) => entry.correct).length;
  const accuracy = answerLog.length ? Math.round((recentCorrect / Math.min(30, answerLog.length)) * 100) : 0;

  const start = () => {
    const questions = buildSession({
      mode,
      count,
      mistakes,
      attempts,
      exam: exam.slug,
      subject,
      difficulty,
      pyqOnly,
      targetPercentile: profile?.targetPercentile,
    });
    if (!questions.length) {
      setNotice("No questions fit those filters. Try a wider difficulty or turn off PYQ-style only.");
      return;
    }
    setNotice("");
    router.push({
      pathname: "/practice-session",
      params: { ids: questions.map((question) => question.id).join(","), mode },
    });
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <AppHeader eyebrow="Practice desk" title="Question time." subtitle="Single-correct MCQs, original and PYQ-style. No fake toppers, no rank games." />

        <View style={styles.metrics}>
          <Card style={styles.metricCard}>
            <Metric label="Bank" value={`${publishedQuestions.length}`} note="published questions" />
          </Card>
          <Card style={styles.metricCard}>
            <Metric label="Mistakes" value={`${mistakes.length}`} note="clear with 2 correct" />
          </Card>
          <Card style={styles.metricCard}>
            <Metric label="Recent" value={`${accuracy}%`} note="last 30 answers" />
          </Card>
        </View>

        <Card>
          <SectionTitle title="Choose the mode" />
          <Segmented options={modes} value={mode} onChange={setMode} />
          <Text style={styles.modeNote}>{modeNote(mode, mistakes.length)}</Text>
        </Card>

        <Card>
          <SectionTitle title="Filters" />
          <Text style={styles.label}>Subject</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.chipRow}>
              {subjects.map((item) => (
                <Chip key={item} label={item} active={subject === item} onPress={() => setSubject(item)} />
              ))}
            </View>
          </ScrollView>
          <Text style={styles.label}>Difficulty</Text>
          <View style={styles.chipWrap}>
            {difficulties.map((item) => (
              <Chip key={item} label={item === "All" ? "All levels" : item} active={difficulty === item} onPress={() => setDifficulty(item)} />
            ))}
          </View>
          <Text style={styles.label}>Questions</Text>
          <View style={styles.chipWrap}>
            {counts.map((item) => (
              <Chip key={item} label={`${item}`} active={count === item} onPress={() => setCount(item)} />
            ))}
          </View>
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: pyqOnly }}
            onPress={() => setPyqOnly((value) => !value)}
            style={styles.checkRow}
          >
            <View style={[styles.checkBox, pyqOnly && styles.checkBoxActive]}>
              {pyqOnly ? <Text style={styles.checkMark}>✓</Text> : null}
            </View>
            <Text style={styles.checkLabel}>PYQ-style only</Text>
          </Pressable>
          <Text style={styles.disclaimer}>Questions are original in-house practice items unless an official source is shown. They are not claimed as actual previous-year papers.</Text>
          {notice ? <Text style={styles.notice}>{notice}</Text> : null}
          <ActionButton label="Start practice" icon="play" onPress={start} />
        </Card>

        <Card tone="paper">
          <SectionTitle title="Full mock" />
          <Text style={styles.paperText}>A timed set using this exam&apos;s marking and difficulty mix. Score is shown immediately, without comparison to anyone else.</Text>
          <ActionButton
            label="Start timed mock"
            icon="timer-outline"
            variant="secondary"
            compact
            onPress={() => router.push({ pathname: "/mock-session", params: { exam: exam.slug, count: "12" } })}
          />
        </Card>
      </ScrollView>
    </Screen>
  );
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={({ pressed }) => [styles.chip, active && styles.chipActive, pressed && styles.chipPressed]}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

function modeNote(mode: PracticeMode, mistakeCount: number) {
  if (mode === "mistakes") return mistakeCount ? "Only questions currently on your mistake list." : "Nothing on the mistake list yet. Start with a daily mix.";
  if (mode === "weak") return "Prioritises lower accuracy and mistakes, then keeps the rest of the mix gentle.";
  if (mode === "quick") return "Five questions for a short, honest burst.";
  return "A balanced set from your exam, adjusted by your goal and past answers.";
}

const styles = StyleSheet.create({
  content: {
    padding: 20,
    paddingBottom: 32,
    gap: spacing.md,
  },
  metrics: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  metricCard: {
    padding: spacing.md,
    flex: 1,
  },
  modeNote: {
    color: colors.paper3,
    fontSize: 12,
    lineHeight: 18,
    marginTop: spacing.md,
  },
  label: {
    color: colors.paper2,
    fontSize: 12,
    fontWeight: "700",
    marginTop: spacing.md,
    marginBottom: 8,
  },
  chipRow: {
    flexDirection: "row",
    gap: 8,
  },
  chipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    borderWidth: 1,
    borderColor: colors.ink4,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 9,
    backgroundColor: colors.ink3,
  },
  chipActive: {
    backgroundColor: colors.lime,
    borderColor: colors.lime,
  },
  chipPressed: {
    opacity: 0.7,
  },
  chipText: {
    color: colors.paper2,
    fontSize: 13,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  chipTextActive: {
    color: colors.ink,
    fontWeight: "900",
  },
  checkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: spacing.md,
  },
  checkBox: {
    width: 22,
    height: 22,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.paper3,
    alignItems: "center",
    justifyContent: "center",
  },
  checkBoxActive: {
    backgroundColor: colors.lime,
    borderColor: colors.lime,
  },
  checkMark: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: "900",
  },
  checkLabel: {
    color: colors.paper2,
    fontSize: 14,
    fontWeight: "700",
  },
  disclaimer: {
    color: colors.paper3,
    fontSize: 11,
    lineHeight: 17,
    marginTop: spacing.md,
  },
  notice: {
    color: colors.tangerine,
    fontSize: 12,
    lineHeight: 18,
    marginTop: spacing.md,
  },
  paperText: {
    color: "rgba(11,11,12,0.72)",
    fontSize: 14,
    lineHeight: 21,
    marginBottom: spacing.md,
  },
});
