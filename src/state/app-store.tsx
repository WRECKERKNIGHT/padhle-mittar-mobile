import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { syllabusKey } from "@/lib/syllabus";
import type {
  AnswerLogEntry,
  AttemptStat,
  Note,
  Planner,
  Profile,
  Question,
  MockResult,
  SyllabusStatus,
} from "@/lib/types";

const STORAGE_KEY = "padhle-bhai-mobile-v2";

type Mode = AnswerLogEntry["mode"];

type AppState = {
  profile: Profile | null;
  planner: Planner | null;
  syllabus: Record<string, SyllabusStatus>;
  attempts: Record<string, AttemptStat>;
  mistakes: string[];
  mistakeFixes: Record<string, number>;
  answerLog: AnswerLogEntry[];
  notes: Note[];
  mockResults: MockResult[];
  xp: number;
  streak: number;
  bestStreak: number;
  lastActive: string | null;
  updatedAt: number;
};

export type MobileSnapshot = AppState;

export type AppController = AppState & {
  hydrated: boolean;
  completeOnboarding: (profile: Profile, planner: Planner) => void;
  updateProfile: (profile: Profile) => void;
  setPlanner: (planner: Planner) => void;
  togglePlanBlock: (dayId: string, blockId: string) => void;
  setSyllabusStatus: (key: string, status: SyllabusStatus) => void;
  recordAnswer: (question: Question, correct: boolean, mode: Mode) => void;
  upsertNote: (note: Note) => void;
  deleteNote: (id: string) => void;
  recordMock: (result: MockResult) => void;
  resetAll: () => void;
  applySnapshot: (snapshot: MobileSnapshot) => void;
};

const defaultState: AppState = {
  profile: null,
  planner: null,
  syllabus: {},
  attempts: {},
  mistakes: [],
  mistakeFixes: {},
  answerLog: [],
  notes: [],
  mockResults: [],
  xp: 0,
  streak: 0,
  bestStreak: 0,
  lastActive: null,
  updatedAt: 0,
};

const AppContext = createContext<AppController | null>(null);

const id = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

const todayKey = () => new Date().toISOString().slice(0, 10);

const stamp = (previous: AppState, patch: Partial<AppState>): AppState => ({
  ...previous,
  ...patch,
  updatedAt: Date.now(),
});

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(defaultState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!active) return;
        if (raw) {
          try {
            const saved = JSON.parse(raw) as Partial<AppState>;
            setState({ ...defaultState, ...saved, updatedAt: saved.updatedAt ?? 0 });
          } catch {
            setState(defaultState);
          }
        }
        setHydrated(true);
      })
      .catch(() => {
        if (active) setHydrated(true);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => undefined);
  }, [hydrated, state]);

  const completeOnboarding = useCallback((profile: Profile, planner: Planner) => {
    const syllabus: Record<string, SyllabusStatus> = {};
    for (const step of planner.roadmap ?? []) {
      syllabus[syllabusKey(profile.exam, step.subject, step.chapter)] = step.status;
    }
    setState((previous) => stamp(previous, { profile, planner, syllabus }));
  }, []);

  const updateProfile = useCallback((profile: Profile) => {
    setState((previous) => stamp(previous, { profile }));
  }, []);

  const setPlanner = useCallback((planner: Planner) => {
    setState((previous) => stamp(previous, { planner }));
  }, []);

  const togglePlanBlock = useCallback((dayId: string, blockId: string) => {
    setState((previous) => {
      if (!previous.planner) return previous;
      return stamp(previous, {
        planner: {
          ...previous.planner,
          days: previous.planner.days.map((day) =>
            day.id === dayId
              ? { ...day, blocks: day.blocks.map((block) => (block.id === blockId ? { ...block, done: !block.done } : block)) }
              : day,
          ),
        },
      });
    });
  }, []);

  const setSyllabusStatus = useCallback((key: string, status: SyllabusStatus) => {
    setState((previous) => stamp(previous, { syllabus: { ...previous.syllabus, [key]: status } }));
  }, []);

  const recordAnswer = useCallback((question: Question, correct: boolean, mode: Mode) => {
    setState((previous) => {
      const attempt = previous.attempts[question.id];
      const nextAttempt: AttemptStat = {
        tries: (attempt?.tries ?? 0) + 1,
        correct: (attempt?.correct ?? 0) + (correct ? 1 : 0),
        lastAt: Date.now(),
        lastCorrect: correct,
        streak: correct ? (attempt?.streak ?? 0) + 1 : 0,
      };
      const fixes = previous.mistakeFixes[question.id] ?? 0;
      let mistakes = previous.mistakes;
      let mistakeFixes = previous.mistakeFixes;
      if (!correct && !mistakes.includes(question.id)) {
        mistakes = [...mistakes, question.id];
      } else if (correct && mistakes.includes(question.id)) {
        const nextFixes = fixes + 1;
        mistakeFixes = { ...mistakeFixes, [question.id]: nextFixes };
        if (nextFixes >= 2) {
          mistakes = mistakes.filter((item) => item !== question.id);
          mistakeFixes = Object.fromEntries(
            Object.entries(mistakeFixes).filter(([key]) => key !== question.id),
          );
        }
      }
      const sameDay = previous.lastActive?.slice(0, 10) === todayKey();
      const streak = sameDay ? previous.streak : correct ? previous.streak + 1 : 0;
      const bestStreak = Math.max(previous.bestStreak, streak);
      const entry: AnswerLogEntry = {
        id: id(),
        questionId: question.id,
        subject: question.subject,
        topic: question.topic,
        difficulty: question.difficulty,
        correct,
        xp: correct ? question.xp : 10,
        at: new Date().toISOString(),
        mode,
      };
      return stamp(previous, {
        attempts: { ...previous.attempts, [question.id]: nextAttempt },
        mistakes,
        mistakeFixes,
        answerLog: [entry, ...previous.answerLog].slice(0, 500),
        xp: previous.xp + entry.xp,
        streak,
        bestStreak,
        lastActive: new Date().toISOString(),
      });
    });
  }, []);

  const upsertNote = useCallback((note: Note) => {
    setState((previous) => {
      const exists = previous.notes.some((item) => item.id === note.id);
      const notes = exists ? previous.notes.map((item) => (item.id === note.id ? note : item)) : [note, ...previous.notes];
      return stamp(previous, { notes });
    });
  }, []);

  const deleteNote = useCallback((noteId: string) => {
    setState((previous) => stamp(previous, { notes: previous.notes.filter((item) => item.id !== noteId) }));
  }, []);

  const recordMock = useCallback((result: MockResult) => {
    setState((previous) => stamp(previous, { mockResults: [result, ...previous.mockResults].slice(0, 20) }));
  }, []);

  const resetAll = useCallback(() => setState({ ...defaultState, updatedAt: Date.now() }), []);

  const applySnapshot = useCallback((snapshot: MobileSnapshot) => {
    setState({ ...defaultState, ...snapshot, updatedAt: snapshot.updatedAt || Date.now() });
  }, []);

  const value = useMemo<AppController>(
    () => ({
      ...state,
      hydrated,
      completeOnboarding,
      updateProfile,
      setPlanner,
      togglePlanBlock,
      setSyllabusStatus,
      recordAnswer,
      upsertNote,
      deleteNote,
      recordMock,
      resetAll,
      applySnapshot,
    }),
    [
      state,
      hydrated,
      completeOnboarding,
      updateProfile,
      setPlanner,
      togglePlanBlock,
      setSyllabusStatus,
      recordAnswer,
      upsertNote,
      deleteNote,
      recordMock,
      resetAll,
      applySnapshot,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const value = useContext(AppContext);
  if (!value) throw new Error("useApp must be used inside AppProvider");
  return value;
}
