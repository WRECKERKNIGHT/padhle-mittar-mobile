import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions } from "react-native";
import { exams } from "@/lib/content";
import { generatePlan } from "@/lib/planner";
import type { PlannerSetup, Profile } from "@/lib/types";
import { useApp } from "@/state/app-store";
import { colors, radius, spacing } from "@/theme";
import { ActionButton, AppHeader, Card, Pill, Screen, SectionTitle } from "@/components/ui";

const levels = ["Just starting", "Some chapters done", "Revision mode", "Mock-test mode"] as const;
const targets = [
  { value: "top-1", label: "Top 1%" },
  { value: "top-5", label: "Top 5%" },
  { value: "top-10", label: "Top 10%" },
  { value: "top-20", label: "Top 20%" },
  { value: "improve", label: "Beat last score" },
] as const;
const classes = ["Class 9", "Class 10", "Class 11", "Class 12", "Dropper"] as const;

export default function StartScreen() {
  const { hydrated, profile, completeOnboarding } = useApp();
  const { width } = useWindowDimensions();
  const maxWidth = Math.min(width - 32, 720);
  const [name, setName] = useState("");
  const [examSlug, setExamSlug] = useState(exams[0]?.slug ?? "jee-main");
  const [klass, setKlass] = useState<string>("Class 12");
  const [level, setLevel] = useState<string>("Just starting");
  const [target, setTarget] = useState<string>("top-10");
  const [minutes, setMinutes] = useState("60");
  const [days, setDays] = useState(6);
  const [weakSubjects, setWeakSubjects] = useState<string[]>([]);
  const [lectureHeavy, setLectureHeavy] = useState(true);
  const [instruction, setInstruction] = useState("");

  const exam = useMemo(() => exams.find((item) => item.slug === examSlug) ?? exams[0], [examSlug]);

  useEffect(() => {
    if (hydrated && profile) router.replace("/(tabs)");
  }, [hydrated, profile]);

  if (!hydrated || profile) {
    return (
      <Screen style={styles.loading}>
        <Pill label="PADHLE MITTAR" tone="lime" />
        <Text style={styles.loadingTitle}>Setting up your desk…</Text>
      </Screen>
    );
  }

  const toggleWeak = (subject: string) => {
    setWeakSubjects((current) =>
      current.includes(subject) ? current.filter((item) => item !== subject) : [...current, subject],
    );
  };

  const begin = () => {
    const safeName = name.trim() || "Student";
    const finalProfile: Profile = {
      name: safeName,
      klass,
      exam: exam.slug,
      attemptYear: exam.date.slice(0, 4),
      targetPercentile: target,
      level,
      petName: "Bhai",
      petColor: "lime",
      weakSubjects,
      status: "Ready to start",
    };
    const setup: PlannerSetup = {
      minutesPerDay: Math.max(25, Number(minutes) || 60),
      daysPerWeek: days,
      weakSubjects,
      strongSubjects: exam.subjects.filter((subject) => !weakSubjects.includes(subject)),
      studyWindow: "Evening",
      lectureHeavy,
      mockDay: 5,
      level,
    };
    const planner = generatePlan(finalProfile, setup, { instruction, now: new Date() });
    completeOnboarding(finalProfile, planner);
    router.replace("/(tabs)");
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={[styles.content, { maxWidth }]} showsVerticalScrollIndicator={false}>
        <AppHeader
          eyebrow="Your plan, your pace"
          title="Let's set the desk."
          subtitle="No rank pressure. Tell us where you are and get a week that actually fits your day."
        />

        <Card>
          <SectionTitle title="01 · About you" />
          <Text style={styles.label}>What should we call you?</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Your name"
            placeholderTextColor={colors.paper3}
            style={styles.input}
            accessibilityLabel="Your name"
          />
          <Text style={styles.label}>Class</Text>
          <View style={styles.chips}>
            {classes.map((item) => (
              <Chip key={item} label={item} active={klass === item} onPress={() => setKlass(item)} />
            ))}
          </View>
        </Card>

        <Card>
          <SectionTitle title="02 · Exam" />
          <View style={styles.chips}>
            {exams.map((item) => (
              <Chip key={item.slug} label={item.short} active={examSlug === item.slug} onPress={() => setExamSlug(item.slug)} />
            ))}
          </View>
          <Text style={styles.examBlurb}>{exam.blurb}</Text>
          <Text style={styles.label}>Start level</Text>
          <View style={styles.chips}>
            {levels.map((item) => (
              <Chip key={item} label={item} active={level === item} onPress={() => setLevel(item)} />
            ))}
          </View>
          <Text style={styles.label}>Goal</Text>
          <View style={styles.chips}>
            {targets.map((item) => (
              <Chip key={item.value} label={item.label} active={target === item.value} onPress={() => setTarget(item.value)} />
            ))}
          </View>
        </Card>

        <Card>
          <SectionTitle title="03 · Time" />
          <Text style={styles.label}>Minutes per day</Text>
          <TextInput
            value={minutes}
            onChangeText={setMinutes}
            keyboardType="number-pad"
            placeholder="60"
            placeholderTextColor={colors.paper3}
            style={styles.input}
            accessibilityLabel="Minutes per day"
          />
          <Text style={styles.label}>Study days</Text>
          <View style={styles.chips}>
            {[4, 5, 6, 7].map((item) => (
              <Chip key={item} label={`${item} days`} active={days === item} onPress={() => setDays(item)} />
            ))}
          </View>
          <Text style={styles.label}>Subjects that need more time</Text>
          <View style={styles.chips}>
            {exam.subjects.map((subject) => (
              <Chip
                key={subject}
                label={subject}
                active={weakSubjects.includes(subject)}
                onPress={() => toggleWeak(subject)}
              />
            ))}
          </View>
          <Chip label="Lecture-heavy week" active={lectureHeavy} onPress={() => setLectureHeavy((value) => !value)} />
          <Text style={styles.label}>Anything else? (optional)</Text>
          <TextInput
            value={instruction}
            onChangeText={setInstruction}
            multiline
            numberOfLines={3}
            placeholder="Example: Monday light, more PYQ for Chemistry"
            placeholderTextColor={colors.paper3}
            style={[styles.input, styles.multiline]}
            accessibilityLabel="Special instruction"
          />
        </Card>

        <ActionButton label="Build my week" icon="arrow-forward" onPress={begin} />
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

const styles = StyleSheet.create({
  loading: {
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
  },
  loadingTitle: {
    color: colors.paper,
    fontSize: 18,
    fontWeight: "800",
  },
  content: {
    width: "100%",
    alignSelf: "center",
    padding: 20,
    paddingBottom: 48,
    gap: spacing.md,
  },
  label: {
    color: colors.paper2,
    fontSize: 12,
    fontWeight: "700",
    marginTop: spacing.md,
    marginBottom: 8,
  },
  input: {
    minHeight: 46,
    borderRadius: radius.md,
    backgroundColor: colors.ink3,
    borderWidth: 1,
    borderColor: colors.ink4,
    color: colors.paper,
    paddingHorizontal: spacing.md,
    fontSize: 15,
  },
  multiline: {
    minHeight: 84,
    paddingTop: 12,
    textAlignVertical: "top",
  },
  chips: {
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
  },
  chipTextActive: {
    color: colors.ink,
    fontWeight: "900",
  },
  examBlurb: {
    color: colors.paper3,
    fontSize: 13,
    lineHeight: 19,
    marginTop: spacing.md,
  },
});
