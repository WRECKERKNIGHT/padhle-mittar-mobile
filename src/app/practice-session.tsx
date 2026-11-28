import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import * as Haptics from "expo-haptics";
import { publishedQuestionById } from "@/lib/question-bank";
import type { AnswerLogEntry, Question } from "@/lib/types";
import { useApp } from "@/state/app-store";
import { colors, radius, spacing } from "@/theme";
import { ActionButton, Card, EmptyState, Pill, ProgressTrack, Screen, SectionTitle } from "@/components/ui";

const validModes: AnswerLogEntry["mode"][] = ["practice", "mock", "pyq", "mistake", "battle"];

export default function PracticeSessionScreen() {
  const params = useLocalSearchParams<{ ids?: string; mode?: string }>();
  const { recordAnswer } = useApp();
  const questions = useMemo<Question[]>(() => {
    const raw = Array.isArray(params.ids) ? params.ids[0] ?? "" : params.ids ?? "";
    return raw
      .split(",")
      .map((id: string): Question | undefined => publishedQuestionById.get(id))
      .filter((question: Question | undefined): question is Question => Boolean(question));
  }, [params.ids]);
  const modeParam = Array.isArray(params.mode) ? params.mode[0] : params.mode;
  const mode = validModes.includes(modeParam as AnswerLogEntry["mode"]) ? (modeParam as AnswerLogEntry["mode"]) : "practice";
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);

  if (!questions.length) {
    return (
      <Screen style={styles.center}>
        <EmptyState
          title="Nothing to practise here"
          body="Go back and choose a wider filter so the desk has questions to show."
          action={<ActionButton label="Back to practice" icon="arrow-back" onPress={() => router.back()} />}
        />
      </Screen>
    );
  }

  if (index >= questions.length) {
    return (
      <Screen>
        <ScrollView contentContainerStyle={styles.content}>
          <Card tone="lime">
            <SectionTitle title="Set finished" action={<Pill label="No rank, just work" />} />
            <Text style={styles.finishScore}>{correctCount}/{questions.length}</Text>
            <Text style={styles.finishText}>{correctCount === questions.length ? "Clean set. Keep the pace gentle and steady." : "Every wrong answer is data, not a verdict. Clear it twice and it leaves the mistake list."}</Text>
          </Card>
          <View style={styles.actions}>
            <ActionButton label="Back to desk" icon="home-outline" onPress={() => router.back()} />
            <ActionButton label="Fix mistakes" icon="refresh-outline" variant="secondary" onPress={() => router.replace({ pathname: "/practice-session", params: { mode: "mistakes" } })} />
          </View>
        </ScrollView>
      </Screen>
    );
  }

  const question = questions[index];
  const correct = selected === question.answer;

  const choose = (optionIndex: number) => {
    if (checked) return;
    void Haptics.selectionAsync();
    setSelected(optionIndex);
  };

  const check = () => {
    if (selected === null || checked) return;
    void Haptics.notificationAsync(correct ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning);
    if (correct) setCorrectCount((value) => value + 1);
    recordAnswer(question, correct, mode);
    setChecked(true);
  };

  const next = () => {
    setIndex((value) => value + 1);
    setSelected(null);
    setChecked(false);
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.top}>
          <Pill label={`${index + 1} / ${questions.length}`} tone="lime" />
          <Pill label={question.subject} tone="violet" />
          <Pill label={question.difficulty} />
        </View>
        <ProgressTrack value={((index + (checked ? 1 : 0)) / questions.length) * 100} />

        <Card>
          <SectionTitle title={question.topic} action={<Pill label={question.source === "pyq-style" ? "PYQ-style practice" : "Original"} />} />
          <Text style={styles.prompt}>{question.prompt}</Text>
          <View style={styles.options}>
            {question.options.map((option, optionIndex) => {
              const isSelected = selected === optionIndex;
              const isAnswer = checked && optionIndex === question.answer;
              const isWrong = checked && isSelected && optionIndex !== question.answer;
              return (
                <Pressable
                  key={`${question.id}-${optionIndex}`}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => choose(optionIndex)}
                  style={({ pressed }) => [
                    styles.option,
                    isSelected && styles.optionSelected,
                    isAnswer && styles.optionCorrect,
                    isWrong && styles.optionWrong,
                    pressed && styles.optionPressed,
                  ]}
                >
                  <View style={[styles.optionMark, isSelected && styles.optionMarkSelected]}>
                    <Text style={[styles.optionMarkText, isSelected && styles.optionMarkTextSelected]}>{String.fromCharCode(65 + optionIndex)}</Text>
                  </View>
                  <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>{option}</Text>
                </Pressable>
              );
            })}
          </View>
        </Card>

        {checked ? (
          <Card>
            <SectionTitle title={correct ? "Correct" : "Not this time"} action={<Pill label={`+${correct ? question.xp : 10} XP`} tone={correct ? "lime" : "tangerine"} />} />
            <Text style={styles.explanation}>{question.explanation}</Text>
          </Card>
        ) : null}

        <ActionButton
          label={checked ? (index === questions.length - 1 ? "See result" : "Next question") : "Check answer"}
          icon={checked ? "arrow-forward" : "checkmark"}
          disabled={selected === null}
          onPress={checked ? next : check}
        />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: {
    justifyContent: "center",
    padding: 20,
  },
  content: {
    padding: 20,
    paddingBottom: 32,
    gap: spacing.md,
  },
  top: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  prompt: {
    color: colors.paper,
    fontSize: 17,
    lineHeight: 25,
    fontWeight: "700",
    marginTop: spacing.md,
  },
  options: {
    gap: 10,
    marginTop: spacing.md,
  },
  option: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    backgroundColor: colors.ink3,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.ink4,
    padding: spacing.md,
  },
  optionSelected: {
    borderColor: colors.lime,
  },
  optionCorrect: {
    borderColor: colors.success,
    backgroundColor: "rgba(182,243,107,0.10)",
  },
  optionWrong: {
    borderColor: colors.danger,
    backgroundColor: "rgba(255,107,107,0.10)",
  },
  optionPressed: {
    opacity: 0.7,
  },
  optionMark: {
    width: 26,
    height: 26,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: colors.ink4,
    alignItems: "center",
    justifyContent: "center",
  },
  optionMarkSelected: {
    backgroundColor: colors.lime,
    borderColor: colors.lime,
  },
  optionMarkText: {
    color: colors.paper3,
    fontSize: 12,
    fontWeight: "900",
  },
  optionMarkTextSelected: {
    color: colors.ink,
  },
  optionText: {
    color: colors.paper2,
    fontSize: 14,
    lineHeight: 20,
    flex: 1,
  },
  optionTextSelected: {
    color: colors.paper,
    fontWeight: "700",
  },
  explanation: {
    color: colors.paper2,
    fontSize: 13,
    lineHeight: 20,
  },
  finishScore: {
    color: colors.ink,
    fontSize: 48,
    fontWeight: "900",
  },
  finishText: {
    color: "rgba(11,11,12,0.72)",
    fontSize: 14,
    lineHeight: 21,
  },
  actions: {
    gap: spacing.sm,
  },
});
