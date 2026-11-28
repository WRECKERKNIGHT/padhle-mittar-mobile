export type Subject = "Physics" | "Chemistry" | "Mathematics" | "Biology" | "General";

export type Difficulty = "easy" | "medium" | "hard";

export type OfficialSource = {
  label: string;
  url: string;
};

export type ExamMarking = {
  label: string;
  correct: number;
  wrong: number;
  skipped: number;
};

export type ExamPatternSection = {
  name: string;
  questions: number;
  detail: string;
};

export type ExamPattern = {
  headline: string;
  paperCount: number;
  durationMinutes: number;
  durationLabel: string;
  totalQuestions: number;
  marking: ExamMarking;
  sections: ExamPatternSection[];
  difficultyMix: Record<Difficulty, number>;
  difficultyBasis: string;
  formatNote: string;
  sources: OfficialSource[];
  destinations: { title: string; items: string[] }[];
  stats: { label: string; value: string }[];
  confidence: "official" | "official-partial" | "calibrated";
};

export type PetColor = "lime" | "tangerine" | "butter";

export type PetKind = "blob" | "bot" | "ghost" | "sprout" | "comet" | "star";

export type PetAccessory = "auto" | "none" | "shades" | "crown" | "headphones" | "party" | "halo" | "aura";

export type ProfileTheme = "lime" | "tangerine" | "butter" | "ocean" | "violet";

export type ProfileEffect = "none" | "glow" | "spark" | "orbit" | "flame";

export type PetMood =
  | "idle"
  | "happy"
  | "focus"
  | "sleepy"
  | "hype"
  | "sad"
  | "shy"
  | "stunned"
  | "glazed"
  | "ko"
  | "mindblown"
  | "love"
  | "cool"
  | "dizzy"
  | "proud";

export type QuestionSource = "original" | "pyq-style" | "imported";

export type Question = {
  id: string;
  subject: Subject;
  topic: string;
  difficulty: Difficulty;
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
  xp: number;
  examSlugs?: string[];
  pyqYear?: number;
  pyqPaper?: string;
  source?: QuestionSource;
};

export type BattleQuestion = Omit<Question, "answer" | "explanation">;

export type QuestionStatus = "draft" | "in_review" | "published" | "retired";

export type AttemptStat = {
  tries: number;
  correct: number;
  lastAt: number;
  lastCorrect: boolean;
  streak: number;
};

export type AnswerLogEntry = {
  id: string;
  questionId: string;
  subject: Subject;
  topic: string;
  difficulty: Difficulty;
  correct: boolean;
  xp: number;
  at: string;
  mode: "practice" | "mock" | "pyq" | "mistake" | "battle";
};

export type MockSubjectScore = {
  subject: string;
  attempted: number;
  correct: number;
  wrong: number;
  skipped: number;
};

export type MockResult = {
  id: string;
  takenAt: string;
  label: string;
  durationSec: number;
  total: number;
  attempted: number;
  correct: number;
  wrong: number;
  skipped: number;
  score: number;
  maxScore: number;
  subjectBreakdown: MockSubjectScore[];
};

export type BossTier = "warmup" | "boss" | "nightmare";

export type BossResult = {
  id: string;
  chapter: string;
  subject: string;
  bossName: string;
  tier: BossTier;
  total: number;
  correct: number;
  wrong: number;
  skipped: number;
  hpLeft: number;
  maxHp: number;
  livesLeft: number;
  won: boolean;
  durationSec: number;
  at: string;
};

export type SquadMember = {
  id: string;
  name: string;
  lastCheckIn: string | null;
};

export type Squad = {
  name: string;
  code: string;
  createdAt: string;
  goal: number;
  intent?: string;
  sessionMinutes?: number;
  sessionStartedAt?: string | null;
  members: SquadMember[];
};

export type SquadMessage = {
  id: string;
  squadCode: string;
  memberId: string;
  memberName: string;
  body: string;
  at: string;
  kind?: "text" | "system";
};

export type CbseStream = "PCM" | "PCB" | "PCMB";

export type Profile = {
  name: string;
  klass: string;
  exam: string;
  cbseStream?: CbseStream;
  attemptYear: string;
  targetPercentile?: string;
  level: string;
  petName: string;
  petColor: PetColor;
  petKind?: PetKind;
  petAccessory?: PetAccessory;
  weakSubjects?: string[];
  avatar?: string;
  banner?: ProfileTheme;
  status?: string;
  aspirations?: string;
  ownedEffects?: ProfileEffect[];
  equippedEffect?: ProfileEffect | null;
  friendCode?: string;
};

export type Exam = {
  slug: string;
  name: string;
  short: string;
  blurb: string;
  date: string;
  subjects: string[];
  seats: string;
};

export type PlanKind = "learn" | "revise" | "practice" | "mock" | "lecture" | "notes" | "focus" | "rest" | "battle";

export type PlanBlock = {
  id: string;
  title: string;
  kind: PlanKind;
  minutes: number;
  subject?: string;
  chapter?: string;
  href?: string;
  done: boolean;
};

export type PlanDay = {
  id: string;
  label: string;
  blocks: PlanBlock[];
};

export type PlannerPace = "foundation" | "build" | "sprint" | "revision" | "mock" | "crash";

export type PlannerStage = "learn" | "lecture" | "practice" | "pyq" | "revision" | "mock";

export type Planner = {
  exam: string;
  startDate: string;
  targetDate: string;
  minutesPerDay: number;
  daysPerWeek: number;
  weakSubjects: string[];
  strongSubjects: string[];
  studyWindow: string;
  lectureHeavy: boolean;
  mockDay: number;
  days: PlanDay[];
  level?: string;
  targetPercentile?: string;
  daysLeft?: number | null;
  pace?: PlannerPace;
  intent?: string;
  roadmap?: ChapterStep[];
  source: "generated" | "ai" | "manual";
  updatedAt: string;
};

export type PlannerSetup = {
  minutesPerDay: number;
  daysPerWeek: number;
  weakSubjects: string[];
  strongSubjects: string[];
  studyWindow: string;
  lectureHeavy: boolean;
  mockDay: number;
  level?: string;
};

export type SyllabusStatus = "not_started" | "learning" | "revised" | "confident";

export type ChapterStep = {
  id: string;
  subject: string;
  chapter: string;
  order: number;
  stage: PlannerStage;
  minutes: number;
  reason: string;
  status: SyllabusStatus;
};

export type Note = {
  id: string;
  title: string;
  body: string;
  subject: string;
  chapter: string;
  tags: string[];
  updatedAt: string;
  kind?: "long" | "short";
  pinned?: boolean;
};

export type LectureProgress = {
  videoId: string;
  title: string;
  channel: string;
  subject: string;
  chapter?: string;
  watchedSec: number;
  completed: boolean;
  updatedAt: string;
};

export type FocusSession = {
  id: string;
  startedAt: string;
  minutes: number;
  task: string;
  strict: boolean;
  completed: boolean;
  violations?: number;
};

export type BreakQuizAnswer = {
  questionId: string;
  selected: number;
  correct: boolean;
  at: string;
};

export type LectureFocusSession = {
  id: string;
  videoId: string;
  title: string;
  channel: string;
  subject: string;
  chapter?: string;
  startedAt: string;
  focusMinutes: number;
  breakMinutes: number;
  watchedSec: number;
  distractions: number;
  quizTotal: number;
  quizCorrect: number;
  completed: boolean;
  failed?: boolean;
  failureReason?: string;
  answers: BreakQuizAnswer[];
  endedAt: string;
};

export type PetMemoryKind = "focus" | "lecture" | "quiz" | "mock" | "boss" | "streak" | "bond" | "note";

export type PetMemory = {
  id: string;
  key: string;
  kind: PetMemoryKind;
  text: string;
  at: string;
};

export type PetTrick = "high-five" | "chai" | "study" | "dance";

export type BattleRecord = {
  id: string;
  roomCode: string;
  role: "host" | "guest";
  subject: string;
  score: number;
  opponentScore: number | null;
  result: "win" | "loss" | "draw" | "incomplete";
  at: string;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  at: string;
};

export type DecisionChoice =
  | "fix"
  | "practice"
  | "lecture"
  | "notes"
  | "mock"
  | "focus"
  | "battle"
  | "rest";
