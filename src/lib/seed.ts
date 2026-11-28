import type { Question } from "./types";
import { extraQuestions } from "./questions-extra";

const coreQuestions: Question[] = [
  {
    id: "phy-001",
    subject: "Physics",
    topic: "Kinematics",
    difficulty: "easy",
    prompt:
      "A ball is thrown straight up with a speed of 20 m/s. Taking g = 10 m/s², how long does it stay in the air before returning to the thrower's hand?",
    options: ["2 s", "4 s", "5 s", "40 s"],
    answer: 1,
    explanation:
      "Time of flight for a projectile returning to the same height is T = 2u/g. Here 2 × 20 / 10 = 4 s. The upward trip takes 2 s; the fall takes another 2 s.",
    xp: 40,
  },
  {
    id: "phy-002",
    subject: "Physics",
    topic: "Laws of Motion",
    difficulty: "easy",
    prompt:
      "A 2 kg block rests on a frictionless horizontal table. A constant 6 N horizontal force acts on it. What is the block's acceleration?",
    options: ["0.33 m/s²", "2 m/s²", "3 m/s²", "12 m/s²"],
    answer: 2,
    explanation:
      "Newton's second law gives a = F/m. With no friction, a = 6/2 = 3 m/s². The normal force and weight cancel vertically.",
    xp: 40,
  },
  {
    id: "phy-003",
    subject: "Physics",
    topic: "Work, Energy & Power",
    difficulty: "medium",
    prompt:
      "Which quantity is conserved in an elastic collision but generally not in a perfectly inelastic collision?",
    options: ["Linear momentum", "Total energy", "Kinetic energy", "Charge"],
    answer: 2,
    explanation:
      "Momentum and total energy are conserved in both. Kinetic energy is conserved only in an elastic collision; in a perfectly inelastic collision some kinetic energy becomes heat, sound or deformation.",
    xp: 40,
  },
  {
    id: "phy-004",
    subject: "Physics",
    topic: "Current Electricity",
    difficulty: "hard",
    prompt:
      "A wire of resistance 10 Ω is stretched uniformly to twice its original length, keeping its volume constant. What is its new resistance?",
    options: ["5 Ω", "20 Ω", "40 Ω", "80 Ω"],
    answer: 2,
    explanation:
      "Volume is constant, so if length doubles, area halves. R = ρL/A therefore becomes 2 × 2 = 4 times the original: 40 Ω.",
    xp: 60,
  },
  {
    id: "chem-001",
    subject: "Chemistry",
    topic: "Periodic Properties",
    difficulty: "medium",
    prompt:
      "Which of the following elements has the highest first ionisation enthalpy?",
    options: ["Na", "Mg", "Al", "Si"],
    answer: 3,
    explanation:
      "Across Period 3, first ionisation enthalpy generally rises because the nuclear charge increases while shielding stays similar. Mg is slightly higher than Al due to its filled 3s subshell, but Si is the highest of these four.",
    xp: 40,
  },
  {
    id: "chem-002",
    subject: "Chemistry",
    topic: "Ionic Equilibrium",
    difficulty: "easy",
    prompt: "What is the pH of a 0.01 M HCl solution at 25 °C?",
    options: ["1", "2", "7", "12"],
    answer: 1,
    explanation:
      "HCl is a strong acid and dissociates completely. [H⁺] = 0.01 M = 10⁻² M, so pH = −log(10⁻²) = 2.",
    xp: 40,
  },
  {
    id: "chem-003",
    subject: "Chemistry",
    topic: "Organic Chemistry",
    difficulty: "easy",
    prompt: "Which functional group is present in ethanoic acid?",
    options: ["Aldehyde", "Ketone", "Carboxylic acid", "Ester"],
    answer: 2,
    explanation:
      "Ethanoic acid (CH₃COOH) contains the −COOH group, which is a carboxylic acid. Aldehydes are −CHO, ketones are C=O between two carbons, and esters are −COO−R.",
    xp: 40,
  },
  {
    id: "chem-004",
    subject: "Chemistry",
    topic: "Chemical Equilibrium",
    difficulty: "medium",
    prompt:
      "For the equilibrium N₂(g) + 3H₂(g) ⇌ 2NH₃(g), what happens to the equilibrium position when the pressure is increased at constant temperature?",
    options: [
      "It shifts towards the reactants",
      "It shifts towards the products",
      "It does not change",
      "The equilibrium constant increases",
    ],
    answer: 1,
    explanation:
      "Increasing pressure favours the side with fewer gaseous moles. The product side has 2 moles of gas versus 4 on the reactant side, so the equilibrium shifts towards NH₃. The equilibrium constant depends only on temperature.",
    xp: 40,
  },
  {
    id: "math-001",
    subject: "Mathematics",
    topic: "Application of Derivatives",
    difficulty: "medium",
    prompt: "If f(x) = x³ − 3x, what is the local minimum value of f?",
    options: ["−4", "−2", "0", "2"],
    answer: 1,
    explanation:
      "f′(x) = 3x² − 3 = 0 gives x = ±1. f″(x) = 6x, which is positive at x = 1, so x = 1 is a local minimum. f(1) = 1 − 3 = −2.",
    xp: 40,
  },
  {
    id: "math-002",
    subject: "Mathematics",
    topic: "Definite Integrals",
    difficulty: "easy",
    prompt: "What is the value of ∫₀¹ 2x dx?",
    options: ["0", "1", "2", "4"],
    answer: 1,
    explanation:
      "∫₀¹ 2x dx = [x²]₀¹ = 1 − 0 = 1. Geometrically, it is the area of a triangle with base 1 and height 2, which is also 1.",
    xp: 40,
  },
  {
    id: "math-003",
    subject: "Mathematics",
    topic: "Trigonometry",
    difficulty: "easy",
    prompt: "If sin θ = 3/5 and θ is acute, what is cos θ?",
    options: ["2/5", "3/4", "4/5", "5/4"],
    answer: 2,
    explanation:
      "Use sin²θ + cos²θ = 1. cos²θ = 1 − 9/25 = 16/25. Since θ is acute, cos θ is positive, so cos θ = 4/5. This is the 3-4-5 triangle.",
    xp: 40,
  },
  {
    id: "math-004",
    subject: "Mathematics",
    topic: "Permutations & Combinations",
    difficulty: "medium",
    prompt: "In how many distinct ways can the letters of the word BHAI be arranged?",
    options: ["6", "12", "18", "24"],
    answer: 3,
    explanation:
      "All four letters in BHAI are different. The number of distinct arrangements is 4! = 4 × 3 × 2 × 1 = 24.",
    xp: 40,
  },
  {
    id: "bio-001",
    subject: "Biology",
    topic: "Cell Biology",
    difficulty: "easy",
    prompt:
      "Which organelle is the primary site of ATP synthesis in a eukaryotic cell?",
    options: ["Ribosome", "Mitochondrion", "Golgi apparatus", "Lysosome"],
    answer: 1,
    explanation:
      "Mitochondria carry out oxidative phosphorylation, producing most of the cell's ATP. Ribosomes make proteins, the Golgi packages them, and lysosomes handle digestion.",
    xp: 40,
  },
  {
    id: "bio-002",
    subject: "Biology",
    topic: "Human Physiology",
    difficulty: "medium",
    prompt: "Which blood vessel carries oxygenated blood to the heart?",
    options: ["Pulmonary artery", "Pulmonary vein", "Vena cava", "Aorta"],
    answer: 1,
    explanation:
      "The pulmonary vein carries oxygenated blood from the lungs to the left atrium. The pulmonary artery is the exception on the other side: it carries deoxygenated blood from the right ventricle to the lungs.",
    xp: 40,
  },
];

export const questions: Question[] = [...coreQuestions, ...extraQuestions];

export const questionById = new Map(questions.map((question) => [question.id, question]));

export const subjects = ["Physics", "Chemistry", "Mathematics", "Biology"] as const;
