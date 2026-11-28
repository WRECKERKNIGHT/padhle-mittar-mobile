import type { Difficulty, Exam, ExamPattern, OfficialSource } from "./types";

export const exams: Exam[] = [
  {
    slug: "jee-main",
    name: "JEE Main",
    short: "JEE",
    blurb: "The gate to NITs, IIITs and the JEE Advanced attempt. Two sessions, one shot at a better score.",
    date: "2027-01-22",
    subjects: ["Physics", "Chemistry", "Mathematics"],
    seats: "NITs · IIITs · GFTIs",
  },
  {
    slug: "jee-advanced",
    name: "JEE Advanced",
    short: "Advanced",
    blurb: "The paper that separates rank from reservation. Depth over speed, and zero room for guesswork.",
    date: "2027-05-18",
    subjects: ["Physics", "Chemistry", "Mathematics"],
    seats: "IITs",
  },
  {
    slug: "neet",
    name: "NEET UG",
    short: "NEET",
    blurb: "One paper, one rank, every medical seat in the country. Accuracy is the whole game.",
    date: "2027-05-02",
    subjects: ["Physics", "Chemistry", "Biology"],
    seats: "MBBS · BDS · AYUSH",
  },
  {
    slug: "cbse-12",
    name: "CBSE Class 12",
    short: "Class 12",
    blurb: "Boards are not a formality. They decide your eligibility, your percentage and your backup plan.",
    date: "2027-02-17",
    subjects: ["Physics", "Chemistry", "Mathematics", "Biology", "English"],
    seats: "Board result",
  },
  {
    slug: "cbse-11",
    name: "CBSE Class 11",
    short: "Class 11",
    blurb: "The year that quietly decides your Class 12. Build the base now or pay for it later.",
    date: "2027-02-17",
    subjects: ["Physics", "Chemistry", "Mathematics", "Biology", "English"],
    seats: "Board result",
  },
  {
    slug: "cbse-10",
    name: "CBSE Class 10",
    short: "Class 10",
    blurb: "Your first real board exam. Clear the concepts, not just the sample paper.",
    date: "2027-02-15",
    subjects: ["Science", "Mathematics", "Social Science", "English"],
    seats: "Board result",
  },
  {
    slug: "cuet",
    name: "CUET UG",
    short: "CUET",
    blurb: "The backdoor to DU, BHU and central universities. Domain subjects plus general test.",
    date: "2027-05-15",
    subjects: ["Physics", "Chemistry", "Mathematics", "Biology", "General Test"],
    seats: "Central universities",
  },
  {
    slug: "bitsat",
    name: "BITSAT",
    short: "BITSAT",
    blurb: "Speed, accuracy and a computer interface. A different rhythm from JEE.",
    date: "2027-05-20",
    subjects: ["Physics", "Chemistry", "Mathematics", "English", "Logical Reasoning"],
    seats: "BITS Pilani · Goa · Hyderabad",
  },
  {
    slug: "nda",
    name: "NDA",
    short: "NDA",
    blurb: "Maths and general ability now, SSB later. Start the written paper early.",
    date: "2027-04-13",
    subjects: ["Mathematics", "General Ability"],
    seats: "Army · Navy · Air Force",
  },
  {
    slug: "olympiads",
    name: "Olympiads",
    short: "Olympiad",
    blurb: "NSEP, NSEB, NSEC and IOQM. For the students who want the problem, not the pattern.",
    date: "2027-02-01",
    subjects: ["Physics", "Chemistry", "Biology", "Mathematics"],
    seats: "Merit + camps",
  },
  {
    slug: "imucet",
    name: "IMUCET",
    short: "IMU-CET",
    blurb: "The Indian Maritime University entrance. 200 MCQs across English, aptitude, physics, chemistry and maths, with 0.25 negative marking.",
    date: "2027-05-23",
    subjects: ["Physics", "Chemistry", "Mathematics", "General"],
    seats: "IMU · Merchant navy",
  },
  {
    slug: "state-cet",
    name: "State CETs",
    short: "State CET",
    blurb: "MHT-CET, KCET, WBJEE and more. Same syllabus, different marking. Practise the local pattern.",
    date: "2027-04-20",
    subjects: ["Physics", "Chemistry", "Mathematics", "Biology"],
    seats: "State colleges",
  },
];

export const examBySlug = (slug: string) => exams.find((exam) => exam.slug === slug);

const mix = (easy: number, medium: number, hard: number): Record<Difficulty, number> => ({
  easy,
  medium,
  hard,
});

const source = (label: string, url: string): OfficialSource => ({ label, url });

const cbseSources = [
  source("CBSE sample papers", "https://cbse.gov.in/cbsenew/samplepaper.html"),
  source("CBSE question papers", "https://www.cbse.gov.in/cbsenew/question-paper.html"),
];

function cbsePattern(examName: string): ExamPattern {
  return {
    headline: "Subject-specific board paper · single-correct revision simulation",
    paperCount: 1,
    durationMinutes: 120,
    durationLabel: "2 hours per revision paper",
    totalQuestions: 50,
    marking: {
      label: "Simulation +1 correct · 0 wrong · 0 skipped",
      correct: 1,
      wrong: 0,
      skipped: 0,
    },
    sections: [
      { name: "Concept drills", questions: 20, detail: "MCQ recall from the subject syllabus" },
      { name: "Application", questions: 20, detail: "MCQ problems from previous-year themes" },
      { name: "Mixed review", questions: 10, detail: "Spaced questions from weaker chapters" },
    ],
    difficultyMix: mix(45, 40, 15),
    difficultyBasis: "Calibrated for board-style revision; CBSE papers vary by subject and year.",
    formatNote: `${examName} uses subject-specific board papers with many non-MCQ items. This desk simulates the MCQ portion for revision; it is not a board-paper replica.`,
    sources: cbseSources,
    destinations: [
      { title: "What it decides", items: ["Eligibility", "Percentage", "Class 11 → 12 base", "Backup options"] },
    ],
    stats: [
      { label: "Paper", value: "Subject-wise" },
      { label: "Revision set", value: "50Q / 120m" },
      { label: "Marking", value: "+1 / 0" },
    ],
    confidence: "calibrated",
  };
}

export const examPatterns: Record<string, ExamPattern> = {
  "jee-main": {
    headline: "Paper 1 PCM: 90 questions in 3 hours · Paper 2 is separate",
    paperCount: 2,
    durationMinutes: 180,
    durationLabel: "3 hours per paper",
    totalQuestions: 90,
    marking: {
      label: "Official +4 correct · −1 wrong · 0 skipped",
      correct: 4,
      wrong: -1,
      skipped: 0,
    },
    sections: [
      { name: "Physics", questions: 30, detail: "30 questions" },
      { name: "Chemistry", questions: 30, detail: "30 questions" },
      { name: "Mathematics", questions: 30, detail: "30 questions" },
    ],
    difficultyMix: mix(25, 50, 25),
    difficultyBasis: "Calibrated simulation mix; NTA does not publish a fixed easy/medium/hard ratio.",
    formatNote: "Mock and Paper Mode simulate Paper 1 PCM. Paper 2 for B.Arch/B.Planning has a different section mix.",
    sources: [source("NTA JEE Main 2026 information notice", "https://nta.ac.in/Download/Notice/Notice_20260120102259.pdf")],
    destinations: [{ title: "Where it leads", items: ["NITs", "IIITs", "GFTIs", "JEE Advanced eligibility"] }],
    stats: [
      { label: "Papers", value: "2" },
      { label: "PCM paper", value: "90Q / 180m" },
      { label: "Marking", value: "+4 / −1" },
    ],
    confidence: "official-partial",
  },
  "jee-advanced": {
    headline: "Two 3-hour papers · 16 questions each · four question types",
    paperCount: 2,
    durationMinutes: 180,
    durationLabel: "3 hours per paper",
    totalQuestions: 32,
    marking: {
      label: "Official mixed scheme; simulation uses +4 / −1",
      correct: 4,
      wrong: -1,
      skipped: 0,
    },
    sections: [
      { name: "Single correct", questions: 4, detail: "+3 / −1 per paper" },
      { name: "Multi correct", questions: 4, detail: "+4 / partial / −1 per paper" },
      { name: "Numerical", questions: 4, detail: "+4 / 0 per paper" },
      { name: "Matching", questions: 4, detail: "+4 / −1 per paper" },
    ],
    difficultyMix: mix(15, 45, 40),
    difficultyBasis: "Calibrated simulation mix; the official paper does not label questions easy/medium/hard.",
    formatNote: "The bank is single-correct MCQ only. Multi-correct, numerical and matching formats are practised as MCQs and scored with the stated simulation scheme.",
    sources: [
      source("JEE Advanced 2026 Paper 1", "https://jeeadv.ac.in/documents/p1_english.pdf"),
      source("JEE Advanced 2026 brochure", "https://jeeadv.ac.in/documents/IBEnglish_2026_1.pdf"),
    ],
    destinations: [{ title: "Where it leads", items: ["IITs", "Advanced PG courses", "Research routes"] }],
    stats: [
      { label: "Papers", value: "2" },
      { label: "Each paper", value: "16Q / 180m" },
      { label: "Formats", value: "4 types" },
    ],
    confidence: "official",
  },
  neet: {
    headline: "One paper: 180 compulsory questions in 180 minutes",
    paperCount: 1,
    durationMinutes: 180,
    durationLabel: "3 hours",
    totalQuestions: 180,
    marking: {
      label: "Official +4 correct · −1 wrong · 0 skipped",
      correct: 4,
      wrong: -1,
      skipped: 0,
    },
    sections: [
      { name: "Physics", questions: 45, detail: "45 questions" },
      { name: "Chemistry", questions: 45, detail: "45 questions" },
      { name: "Biology", questions: 90, detail: "90 questions" },
    ],
    difficultyMix: mix(30, 50, 20),
    difficultyBasis: "Calibrated simulation mix; NTA does not publish a fixed difficulty ratio.",
    formatNote: "Single-correct MCQ paper; the question bank mirrors that format. Botany and Zoology are combined under Biology.",
    sources: [
      source("NTA NEET 2026 information", "https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/02/202602231394640855.pdf"),
      source("NTA NEET format clarification", "https://nta.ac.in/Download/Notice/Notice_20250125132355.pdf"),
    ],
    destinations: [{ title: "Where it leads", items: ["MBBS", "BDS", "AYUSH", "Veterinary courses"] }],
    stats: [
      { label: "Paper", value: "1" },
      { label: "Questions", value: "180" },
      { label: "Marking", value: "+4 / −1" },
    ],
    confidence: "official",
  },
  "cbse-12": cbsePattern("CBSE Class 12"),
  "cbse-11": cbsePattern("CBSE Class 11"),
  "cbse-10": cbsePattern("CBSE Class 10"),
  cuet: {
    headline: "50 questions per paper · 60 minutes · choose up to five subjects",
    paperCount: 1,
    durationMinutes: 60,
    durationLabel: "60 minutes per paper",
    totalQuestions: 50,
    marking: {
      label: "Official +5 correct · −1 wrong · 0 skipped",
      correct: 5,
      wrong: -1,
      skipped: 0,
    },
    sections: [{ name: "Selected paper", questions: 50, detail: "All questions are compulsory" }],
    difficultyMix: mix(35, 45, 20),
    difficultyBasis: "Calibrated simulation mix; NTA does not publish a fixed difficulty ratio.",
    formatNote: "CUET is a multi-paper exam. This simulator runs one 50-question paper at a time; add papers from the CUET bulletin when planning.",
    sources: [source("NTA CUET UG 2026 information", "https://cdnbbsr.s3waas.gov.in/s3d1a21da7bca4abff8b0b61b87597de73/uploads/2026/01/202601031633478370.pdf")],
    destinations: [{ title: "Where it leads", items: ["DU", "BHU", "Central universities", "Other participating universities"] }],
    stats: [
      { label: "Per paper", value: "50Q / 60m" },
      { label: "Subjects", value: "Up to 5" },
      { label: "Marking", value: "+5 / −1" },
    ],
    confidence: "official",
  },
  bitsat: {
    headline: "130 objective questions in 3 hours · speed changes the game",
    paperCount: 1,
    durationMinutes: 180,
    durationLabel: "3 hours",
    totalQuestions: 130,
    marking: {
      label: "Official +3 correct · −1 wrong · 0 skipped",
      correct: 3,
      wrong: -1,
      skipped: 0,
    },
    sections: [
      { name: "Physics", questions: 30, detail: "30 questions" },
      { name: "Chemistry", questions: 30, detail: "30 questions" },
      { name: "English", questions: 10, detail: "English proficiency" },
      { name: "Logical Reasoning", questions: 20, detail: "20 questions" },
      { name: "Math or Biology", questions: 40, detail: "Part IV depends on the programme" },
    ],
    difficultyMix: mix(30, 45, 25),
    difficultyBasis: "Calibrated simulation mix; BITS does not publish a fixed difficulty ratio.",
    formatNote: "Computer-based objective MCQs. Part IV is Mathematics or Biology depending on the programme you choose.",
    sources: [source("BITSAT 2026 brochure", "https://www.bitsadmission.com/FD/downloads/BITSAT-2026_brochure.pdf?02022026")],
    destinations: [{ title: "Where it leads", items: ["BITS Pilani", "BITS Goa", "BITS Hyderabad"] }],
    stats: [
      { label: "Paper", value: "130Q / 180m" },
      { label: "Sections", value: "5" },
      { label: "Marking", value: "+3 / −1" },
    ],
    confidence: "official",
  },
  nda: {
    headline: "Mathematics and General Ability papers · 2.5 hours each",
    paperCount: 2,
    durationMinutes: 150,
    durationLabel: "2.5 hours per paper",
    totalQuestions: 150,
    marking: {
      label: "Negative marking applies; simulation uses +1 / −1/3",
      correct: 1,
      wrong: -1 / 3,
      skipped: 0,
    },
    sections: [
      { name: "Mathematics", questions: 120, detail: "2.5 hours / 300 marks" },
      { name: "General Ability Test", questions: 150, detail: "2.5 hours / 600 marks" },
    ],
    difficultyMix: mix(40, 45, 15),
    difficultyBasis: "Calibrated simulation mix; UPSC does not publish a fixed difficulty ratio.",
    formatNote: "The official 2026 excerpt confirms objective papers, durations and marks. Historical question counts are used only for simulation sizing; confirm exact counts in the notification.",
    sources: [
      source("UPSC NDA-II 2026 notification", "https://www.upsc.gov.in/sites/default/files/Notif-NDA-II-2026-Engl-200526.pdf"),
      source("UPSC NDA-II 2026 alternate", "https://upsc.gov.in/uploads/2026/06/Notif-NDA-II-2026-1.pdf"),
    ],
    destinations: [{ title: "Where it leads", items: ["Army", "Navy", "Air Force", "SSB"] }],
    stats: [
      { label: "Papers", value: "2" },
      { label: "Mathematics", value: "300 marks" },
      { label: "GAT", value: "600 marks" },
    ],
    confidence: "official-partial",
  },
  olympiads: {
    headline: "NSEA / NSEB / NSEC / NSEP first-stage practice",
    paperCount: 1,
    durationMinutes: 120,
    durationLabel: "2 hours per simulation",
    totalQuestions: 30,
    marking: {
      label: "Calibrated +1 correct · −1/4 wrong",
      correct: 1,
      wrong: -0.25,
      skipped: 0,
    },
    sections: [
      { name: "Concept core", questions: 12, detail: "Syllabus fundamentals" },
      { name: "Application", questions: 12, detail: "Multi-step problems" },
      { name: "Challenge", questions: 6, detail: "Olympiad-style depth" },
    ],
    difficultyMix: mix(15, 40, 45),
    difficultyBasis: "Calibrated simulation; HBCSE does not publish one common pattern for all olympiads.",
    formatNote: "HBCSE brochure confirms the first-stage olympiads. Exact paper structure differs by subject; this set is a practice simulation, not a replica.",
    sources: [source("HBCSE Olympiad brochure 2026-27", "https://olympiads.hbcse.tifr.res.in/wp-content/uploads/2026/10/Brochure-2026-27-English-1.pdf")],
    destinations: [{ title: "Where it leads", items: ["INBO", "INChO", "INPhO", "IPHO/ICHO/IBO routes"] }],
    stats: [
      { label: "First stage", value: "4 exams" },
      { label: "Simulation", value: "30Q / 120m" },
      { label: "Focus", value: "Depth" },
    ],
    confidence: "calibrated",
  },
  "state-cet": {
    headline: "MHT-CET-style PCM/PCB paper · local pattern practice",
    paperCount: 1,
    durationMinutes: 180,
    durationLabel: "3 hours",
    totalQuestions: 150,
    marking: {
      label: "Calibrated +1 correct · 0 wrong",
      correct: 1,
      wrong: 0,
      skipped: 0,
    },
    sections: [
      { name: "Physics", questions: 50, detail: "PCM/PCB paper" },
      { name: "Chemistry", questions: 50, detail: "PCM/PCB paper" },
      { name: "Mathematics or Biology", questions: 50, detail: "Depends on stream" },
    ],
    difficultyMix: mix(35, 50, 15),
    difficultyBasis: "Calibrated simulation; confirm the latest state CET brochure before relying on counts.",
    formatNote: "State CETs differ by state and year. This set follows a common MHT-CET-style PCM/PCB shape; verify the exact paper from your state authority.",
    sources: [source("Maharashtra CET Cell brochure", "https://dse2026.mahacet.org.in/dse_26/assets/pdf/Information_Brochure_UG_%26_PG_2026-27.pdf")],
    destinations: [{ title: "Where it leads", items: ["State engineering colleges", "State pharmacy colleges", "Local professional courses"] }],
    stats: [
      { label: "Paper", value: "150Q / 180m" },
      { label: "Sections", value: "3" },
      { label: "Marking", value: "+1 / 0" },
    ],
    confidence: "official-partial",
  },
  imucet: {
    headline: "200 multiple-choice questions across English, aptitude, Physics, Chemistry and Maths",
    paperCount: 1,
    durationMinutes: 150,
    durationLabel: "2.5 hours per simulation",
    totalQuestions: 200,
    marking: {
      label: "Calibrated +1 correct · −1/4 wrong",
      correct: 1,
      wrong: -0.25,
      skipped: 0,
    },
    sections: [
      { name: "English", questions: 40, detail: "Language and comprehension" },
      { name: "General Aptitude", questions: 40, detail: "Reasoning and numerical ability" },
      { name: "Physics", questions: 40, detail: "Class 12 level" },
      { name: "Chemistry", questions: 40, detail: "Class 12 level" },
      { name: "Mathematics", questions: 40, detail: "Class 12 level" },
    ],
    difficultyMix: mix(40, 45, 15),
    difficultyBasis: "Calibrated simulation; the official prospectus excerpt confirms 200 MCQs and subjects, not a difficulty ratio.",
    formatNote: "The official 2026 prospectus confirms 200 MCQs and the subject list. Duration and section counts are calibrated for practice; verify the latest hall ticket instructions.",
    sources: [source("IMU 2026-27 prospectus", "https://www.imu.edu.in/imunew/uploads/files/admissions/2026/Prospectus_2026-27_19032026.pdf")],
    destinations: [{ title: "Where it leads", items: ["B.Tech (ME)", "B.Tech (NAOE)", "B.Sc (NS)", "DNS cadet programmes"] }],
    stats: [
      { label: "Paper", value: "200 MCQs" },
      { label: "Subjects", value: "5" },
      { label: "Marking", value: "+1 / −1/4" },
    ],
    confidence: "official-partial",
  },
};

export type ExamBlueprint = {
  mockSizes: number[];
  mockDurations: number[];
  paperSizes: number[];
  paperDurations: number[];
  defaultMockSize: number;
  defaultMockMinutes: number;
  defaultPaperSize: number;
  defaultPaperMinutes: number;
};

function uniqueNumbers(values: number[]) {
  return Array.from(new Set(values));
}

function blueprintFromPattern(pattern: ExamPattern): ExamBlueprint {
  const sizes = uniqueNumbers([Math.min(12, pattern.totalQuestions), Math.min(25, pattern.totalQuestions), Math.min(45, pattern.totalQuestions), pattern.totalQuestions]);
  const durations = uniqueNumbers([Math.min(10, pattern.durationMinutes), Math.min(30, pattern.durationMinutes), Math.min(60, pattern.durationMinutes), pattern.durationMinutes]);
  return {
    mockSizes: sizes,
    mockDurations: durations,
    paperSizes: sizes,
    paperDurations: durations,
    defaultMockSize: pattern.totalQuestions,
    defaultMockMinutes: pattern.durationMinutes,
    defaultPaperSize: pattern.totalQuestions,
    defaultPaperMinutes: pattern.durationMinutes,
  };
}

export const examBlueprints: Record<string, ExamBlueprint> = Object.fromEntries(
  Object.entries(examPatterns).map(([slug, pattern]) => [slug, blueprintFromPattern(pattern)]),
);

export const examPattern = (slug: string) => examPatterns[slug] ?? examPatterns["jee-main"];
export const examBlueprint = (slug: string) => examBlueprints[slug] ?? examBlueprints["jee-main"];

export const pains = [
  {
    title: "You don't lack content.",
    body: "You have 14 PDFs, 6 playlists and a folder called 'final final'. What you don't have is the next 25 minutes.",
  },
  {
    title: "You revise what feels good.",
    body: "Toppers don't revise chapters. They revise the nine questions that embarrassed them last week.",
  },
  {
    title: "One bad mock ruins the week.",
    body: "Not because you're weak. Because nothing catches the spiral before it becomes three skipped days.",
  },
];

export const features = [
  {
    kicker: "01",
    title: "Today's 3",
    body: "Three missions, picked for you. One mistake to fix, one drill to run, one card to recall. Done in under 25 minutes.",
  },
  {
    kicker: "02",
    title: "Mistake Bank",
    body: "Every wrong answer goes into a bank. It keeps coming back until you get it right twice. No hiding.",
  },
  {
    kicker: "03",
    title: "60-second drills",
    body: "Burpees for your brain. Five rapid questions between classes, with instant explanations.",
  },
  {
    kicker: "04",
    title: "A pet that remembers",
    body: "Name it, colour it, feed it XP. It gets happier when you show up and dramatic when you vanish.",
  },
  {
    kicker: "05",
    title: "Exam countdown",
    body: "A honest number of days, not a guilt trip. Your plan adjusts when you miss a day.",
  },
  {
    kicker: "06",
    title: "Proof, not vibes",
    body: "Accuracy by subject, mistake recovery rate and consistency. The stuff that actually predicts a score.",
  },
];

export const steps = [
  {
    step: "01",
    title: "Tell us the exam",
    body: "Class, target exam and attempt year. Sixty seconds, no phone number, no OTP.",
  },
  {
    step: "02",
    title: "Adopt your bhai",
    body: "Pick a name and a colour. It will be emotionally attached to your consistency by tomorrow.",
  },
  {
    step: "03",
    title: "Do the first three",
    body: "A ten-minute session. You leave with one fixed mistake and a plan for tomorrow.",
  },
];

export const principles = [
  "No pay-to-win. The best explanation is never behind a paywall.",
  "No streak guilt. A freeze protects your streak; your pet forgives you.",
  "No fake urgency. Countdowns are real dates, not countdown timers on a checkout.",
  "No ads inside practice. Ever.",
];

export const faqs = [
  {
    q: "Is PADHLE MITTAR actually free?",
    a: "Yes. The core loop — Today's 3, the Mistake Bank, drills and notes — is free. We keep the lights on with clearly labelled partner links outside practice sessions. No behavioural ad targeting, and no ads inside a question.",
  },
  {
    q: "Is this affiliated with JEE, NEET or CBSE?",
    a: "No. PADHLE MITTAR is an independent study tool. Exam names are used only to describe what you're preparing for. Always verify dates, eligibility and syllabus with the official conducting body.",
  },
  {
    q: "Where do the questions come from?",
    a: "Every question is written in-house, using publicly available syllabi and past-paper patterns as inspiration. We do not copy question banks, coaching material or another site's explanations.",
  },
  {
    q: "Do I need an account?",
    a: "Not to try it. This build keeps your progress on your device. When accounts launch, they'll be optional and DPDP-compliant, with parental consent for users under 18.",
  },
  {
    q: "Can I use it on my phone?",
    a: "It's designed mobile-first. The whole loop works one-thumbed, in a queue, between two periods.",
  },
  {
    q: "Is my pet going to make me feel bad?",
    a: "It will be passive-aggressive at worst. There are no public leaderboards of shame, no loss-framed streaks, and no notifications after 10 pm.",
  },
];

export const examDisclaimer =
  "Exam dates shown here are indicative and may change. Always confirm with the official conducting body before planning.";
