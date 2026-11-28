import type { Difficulty, Question, Subject } from "./types";

type Rng = () => number;

type Draft = {
  stem: string;
  correct: string;
  distractors: string[];
  explanation: string;
};

type Template = (r: Rng, difficulty: Difficulty) => Draft;

type SubjectConfig = {
  subject: Subject;
  weight: number;
  topics: string[];
};

type ExamConfig = {
  slug: string;
  name: string;
  total: number;
  hardShare: number;
  subjects: SubjectConfig[];
  pyqYears: number[];
};

function hashSeed(text: string) {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mulberry32(seed: number): Rng {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

const between = (r: Rng, min: number, max: number) => min + Math.floor(r() * (max - min + 1));

const fmt = (value: number) => {
  const rounded = Math.round(value * 100) / 100;
  if (Number.isInteger(rounded)) return String(rounded);
  return rounded.toFixed(2).replace(/0$/, "");
};

const storyScenes: Record<Subject, string[]> = {
  Physics: [
    "In a school lab, a cart rolls along a smooth track.",
    "On a straight road, a driver keeps an eye on the speedometer.",
    "At home, a student checks a small circuit before dinner.",
    "During the physics period, the teacher writes one clean example on the board.",
    "In a workshop, a machine part moves with steady acceleration.",
    "While revising late at night, Kabir sketches the situation before solving.",
  ],
  Chemistry: [
    "In the chemistry lab, a student measures the solution carefully.",
    "On the exam page, a small reaction waits to be understood.",
    "At the study table, Meera rewrites the equation in her own words.",
    "During a practical class, the teacher asks for one careful calculation.",
    "In a mock test, the same idea returns in a new coat.",
    "While revising from a textbook, Arjun pauses on a familiar example.",
  ],
  Mathematics: [
    "In a notebook full of rough work, one question looks shorter than the rest.",
    "At a stationery shop, Riya picks up a fresh page for one more sum.",
    "During a maths period, the teacher leaves a quiet challenge on the board.",
    "On a rainy afternoon, Aman works through a single problem properly.",
    "In the Revision Zone, the same concept appears with different numbers.",
    "The page is neat, the question is short, and the trick is familiar.",
  ],
  Biology: [
    "During a field study, a student watches a small patch of life closely.",
    "In the biology lab, a slide waits under the microscope.",
    "At her desk, Neha labels the diagram before attempting the question.",
    "In a forest trail observation, every small detail has a role.",
    "On a revision sheet, one process is shown step by step.",
    "Inside a living cell, the same story is playing out quietly.",
  ],
  General: [
    "In a reasoning class, the teacher asks everyone to slow down and read twice.",
    "On the last page of a newspaper, a short puzzle catches the eye.",
    "At home, a student turns an everyday situation into a question.",
    "During an aptitude drill, the trick is hidden in plain sight.",
    "In a quiet library corner, one line changes the whole answer.",
    "While waiting for a bus, Isha solves the question in her head.",
  ],
};

const topicLeads = [
  "The chapter idea here is",
  "This small problem sits inside",
  "The whole situation turns on",
  "Before touching the numbers, name the idea:",
  "One clean thought is enough for",
  "The textbook would file this under",
];

const caseNotes = [
  "Read it once, then trust the setup.",
  "The working matters more than the hurry.",
  "Write the given values first; the rest follows.",
  "A calm second look saves a silly mistake.",
  "This is the kind of question that rewards patience.",
  "Keep the units in sight till the end.",
];

function lowerFirst(value: string) {
  return value.charAt(0).toLowerCase() + value.slice(1);
}

function bookify(raw: Draft, subject: Subject, topic: string, examSlug: string, index: number): Draft {
  const r = mulberry32(hashSeed(`${examSlug}|book|${index}`));
  const scene = storyScenes[subject][Math.floor(r() * storyScenes[subject].length)];
  const lead = topicLeads[Math.floor(r() * topicLeads.length)];
  const note = caseNotes[(index + hashSeed(examSlug)) % caseNotes.length];
  let body = raw.stem.replace(/^A body\b/, subject === "Physics" ? "A cart" : "An object");
  body = body.replace(/\bbody\b/g, subject === "Physics" ? "cart" : "sample");
  const asksDirectly = /^(Find|Calculate|Determine|Compute|What|How)\b/i.test(body);
  if (asksDirectly) {
    body = body
      .replace(/^Find\s+/i, "What is ")
      .replace(/^Calculate\s+/i, "Work out ")
      .replace(/^Determine\s+/i, "Work out ")
      .replace(/^Compute\s+/i, "Work out ")
      .replace(/\.$/, "?");
  }
  const stem = `${scene} ${lead} ${topic.toLowerCase()}. ${lowerFirst(body)} ${note}`;
  return { ...raw, stem };
}

function optionSet(r: Rng, correct: string, distractors: string[]) {
  const seen = new Set<string>([correct]);
  const list = [correct];
  for (const item of distractors) {
    if (!seen.has(item)) {
      seen.add(item);
      list.push(item);
    }
  }
  let step = 1;
  while (list.length < 4) {
    const numeric = Number(correct);
    const candidate = Number.isFinite(numeric) ? fmt(numeric + step) : `${correct} ${step}`;
    if (!seen.has(candidate)) {
      seen.add(candidate);
      list.push(candidate);
    }
    step += 1;
  }
  for (let index = list.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(r() * (index + 1));
    [list[index], list[swap]] = [list[swap], list[index]];
  }
  return { options: list, answer: list.indexOf(correct) };
}

const physicsTemplates: Template[] = [
  (r, d) => {
    const u = between(r, 2, 20);
    const a = between(r, 1, 9);
    const t = between(r, 2, 10);
    const v = u + a * t;
    if (d === "hard") {
      return {
        stem: `A body starting at ${u} m/s reaches ${v} m/s in ${t} s under uniform acceleration. Find the acceleration.`,
        correct: fmt(a),
        distractors: [fmt(a + 1), fmt(Math.max(1, a - 1)), fmt(a * 2)],
        explanation: `Using v = u + at, a = (v - u)/t = (${v} - ${u})/${t} = ${a} m/s².`,
      };
    }
    return {
      stem: `A body starts at ${u} m/s and accelerates uniformly at ${a} m/s² for ${t} s. Find its final velocity.`,
      correct: fmt(v),
      distractors: [fmt(v + a), fmt(v - a), fmt(u + t)],
      explanation: `v = u + at = ${u} + ${a} × ${t} = ${v} m/s.`,
    };
  },
  (r, d) => {
    const u = between(r, 0, 12);
    const a = between(r, 2, 8);
    const t = between(r, 2, 8);
    const s = u * t + (a * t * t) / 2;
    if (d === "hard") {
      return {
        stem: `A body travels ${fmt(s)} m in ${t} s with acceleration ${a} m/s². Find its initial velocity.`,
        correct: fmt(u),
        distractors: [fmt(u + 1), fmt(Math.max(0, u - 2)), fmt(u + t)],
        explanation: `s = ut + ½at², so u = (s - ½at²)/t = (${fmt(s)} - ${fmt((a * t * t) / 2)})/${t} = ${u} m/s.`,
      };
    }
    return {
      stem: `A body starts at ${u} m/s with acceleration ${a} m/s². Find the distance covered in ${t} s.`,
      correct: fmt(s),
      distractors: [fmt(s + u), fmt(s + a), fmt(u * t)],
      explanation: `s = ut + ½at² = ${u}×${t} + ½×${a}×${t}² = ${fmt(s)} m.`,
    };
  },
  (r, d) => {
    const m = between(r, 2, 20);
    const v = between(r, 2, 15);
    const ke = (m * v * v) / 2;
    if (d === "hard") {
      return {
        stem: `A ${m} kg body has kinetic energy ${fmt(ke)} J. Find its speed.`,
        correct: fmt(v),
        distractors: [fmt(v + 1), fmt(v - 1 > 0 ? v - 1 : v + 2), fmt(v * 2)],
        explanation: `KE = ½mv², so v = √(2KE/m) = √(${fmt(2 * ke)}/${m}) = ${v} m/s.`,
      };
    }
    return {
      stem: `Find the kinetic energy of a ${m} kg body moving at ${v} m/s.`,
      correct: fmt(ke),
      distractors: [fmt(m * v), fmt(ke + m), fmt(ke / 2)],
      explanation: `KE = ½mv² = ½ × ${m} × ${v}² = ${fmt(ke)} J.`,
    };
  },
  (r, d) => {
    const v = between(r, 4, 60);
    const resistance = between(r, 2, 20);
    const current = v / resistance;
    if (d === "hard") {
      return {
        stem: `A resistor carries ${fmt(current)} A when ${v} V is applied. Find its resistance.`,
        correct: fmt(resistance),
        distractors: [fmt(resistance + 1), fmt(resistance * 2), fmt(v)],
        explanation: `R = V/I = ${v}/${fmt(current)} = ${resistance} Ω.`,
      };
    }
    const power = v * current;
    return {
      stem: `A ${resistance} Ω resistor is connected to a ${v} V source. Find the power dissipated.`,
      correct: fmt(power),
      distractors: [fmt(v), fmt(power / 2), fmt(power + resistance)],
      explanation: `I = V/R = ${v}/${resistance} = ${fmt(current)} A, so P = VI = ${v} × ${fmt(current)} = ${fmt(power)} W.`,
    };
  },
  (r, d) => {
    const frequency = between(r, 2, 50);
    const wavelength = between(r, 2, 20);
    const speed = frequency * wavelength;
    if (d === "hard") {
      return {
        stem: `A wave travels at ${speed} m/s with frequency ${frequency} Hz. Find its wavelength.`,
        correct: fmt(wavelength),
        distractors: [fmt(wavelength + 1), fmt(frequency), fmt(wavelength * 2)],
        explanation: `λ = v/f = ${speed}/${frequency} = ${wavelength} m.`,
      };
    }
    return {
      stem: `A wave has frequency ${frequency} Hz and wavelength ${wavelength} m. Find its speed.`,
      correct: fmt(speed),
      distractors: [fmt(speed + frequency), fmt(frequency + wavelength), fmt(speed / 2)],
      explanation: `v = fλ = ${frequency} × ${wavelength} = ${speed} m/s.`,
    };
  },
  (r, d) => {
    const mass = between(r, 2, 30);
    const height = between(r, 2, 20);
    const energy = mass * 10 * height;
    if (d === "hard") {
      return {
        stem: `A body gains ${energy} J of potential energy when lifted to ${height} m (g = 10 m/s²). Find its mass.`,
        correct: fmt(mass),
        distractors: [fmt(mass + 1), fmt(mass * 2), fmt(height)],
        explanation: `PE = mgh, so m = PE/(gh) = ${energy}/(10 × ${height}) = ${mass} kg.`,
      };
    }
    return {
      stem: `Find the gravitational potential energy of a ${mass} kg body at ${height} m (g = 10 m/s²).`,
      correct: fmt(energy),
      distractors: [fmt(mass * height), fmt(energy + mass), fmt(energy / 2)],
      explanation: `PE = mgh = ${mass} × 10 × ${height} = ${energy} J.`,
    };
  },
  (r, d) => {
    const length = between(r, 1, 9);
    const factor = between(r, 2, 5);
    const originalPeriod = 2 * length;
    if (d === "hard") {
      return {
        stem: `A pendulum's period becomes ${fmt(originalPeriod * factor)} s after its length is multiplied by ${factor * factor}. What was the original period?`,
        correct: fmt(originalPeriod),
        distractors: [fmt(originalPeriod * factor), fmt(originalPeriod / factor), fmt(originalPeriod + factor)],
        explanation: `T ∝ √L, so multiplying length by ${factor * factor} multiplies T by ${factor}. Original T = ${fmt(originalPeriod * factor)}/${factor} = ${fmt(originalPeriod)} s.`,
      };
    }
    return {
      stem: `A pendulum has period ${fmt(originalPeriod)} s. Its length is made ${factor * factor} times longer. Find the new period.`,
      correct: fmt(originalPeriod * factor),
      distractors: [fmt(originalPeriod * factor * factor), fmt(originalPeriod + factor), fmt(originalPeriod / factor)],
      explanation: `T ∝ √L, so new T = ${fmt(originalPeriod)} × √(${factor * factor}) = ${fmt(originalPeriod * factor)} s.`,
    };
  },
  (r, d) => {
    const heat = between(r, 100, 900);
    const work = between(r, 20, 200);
    const internal = heat - work;
    if (d === "hard") {
      return {
        stem: `A gas absorbs ${heat} J and does ${work} J of work. Find the change in internal energy.`,
        correct: fmt(internal),
        distractors: [fmt(heat + work), fmt(work), fmt(heat)],
        explanation: `First law: ΔU = Q - W = ${heat} - ${work} = ${internal} J.`,
      };
    }
    return {
      stem: `A gas absorbs ${heat} J of heat and its internal energy rises by ${internal} J. Find the work done by the gas.`,
      correct: fmt(work),
      distractors: [fmt(heat), fmt(internal), fmt(heat + internal)],
      explanation: `W = Q - ΔU = ${heat} - ${internal} = ${work} J.`,
    };
  },
];

const chemistryTemplates: Template[] = [
  (r, d) => {
    const moles = between(r, 1, 12);
    const litres = between(r, 1, 8);
    const molarity = moles / litres;
    if (d === "hard") {
      return {
        stem: `A solution has molarity ${fmt(molarity)} M and contains ${moles} mol of solute. Find its volume in litres.`,
        correct: fmt(litres),
        distractors: [fmt(litres + 1), fmt(moles), fmt(litres * 2)],
        explanation: `V = n/M = ${moles}/${fmt(molarity)} = ${litres} L.`,
      };
    }
    return {
      stem: `Find the molarity of a solution containing ${moles} mol solute in ${litres} L of solution.`,
      correct: fmt(molarity),
      distractors: [fmt(moles * litres), fmt(molarity + 1), fmt(moles)],
      explanation: `M = n/V = ${moles}/${litres} = ${fmt(molarity)} M.`,
    };
  },
  (r, d) => {
    const molarMass = [18, 28, 40, 44, 58, 98][between(r, 0, 5)];
    const mass = molarMass * between(r, 1, 6);
    const moles = mass / molarMass;
    if (d === "hard") {
      return {
        stem: `${mass} g of a compound of molar mass ${molarMass} g/mol is taken. How many moles is that?`,
        correct: fmt(moles),
        distractors: [fmt(moles + 1), fmt(mass), fmt(moles / 2)],
        explanation: `n = m/M = ${mass}/${molarMass} = ${fmt(moles)} mol.`,
      };
    }
    return {
      stem: `Find the mass of ${fmt(moles)} mol of a compound with molar mass ${molarMass} g/mol.`,
      correct: fmt(mass),
      distractors: [fmt(molarMass), fmt(mass + molarMass), fmt(mass / 2)],
      explanation: `m = n × M = ${fmt(moles)} × ${molarMass} = ${mass} g.`,
    };
  },
  (r, d) => {
    const ph = between(r, 1, 6);
    if (d === "hard") {
      return {
        stem: `A solution has pH ${ph}. What is its hydrogen ion concentration in mol/L?`,
        correct: `1 × 10^-${ph}`,
        distractors: [`1 × 10^-${ph + 1}`, `1 × 10^${ph}`, `10 × 10^-${ph}`],
        explanation: `pH = -log[H⁺], so [H⁺] = 10^-pH = 1 × 10^-${ph} M.`,
      };
    }
    return {
      stem: `Find the pH of a solution with [H⁺] = 1 × 10^-${ph} M.`,
      correct: fmt(ph),
      distractors: [fmt(14 - ph), fmt(ph + 1), fmt(ph * 2)],
      explanation: `pH = -log[H⁺] = -log(10^-${ph}) = ${ph}.`,
    };
  },
  (r, d) => {
    const initialVolume = between(r, 2, 20);
    const finalVolume = initialVolume * between(r, 2, 4);
    const factor = finalVolume / initialVolume;
    if (d === "hard") {
      return {
        stem: `A gas at ${finalVolume} L is compressed to ${initialVolume} L at constant temperature. By what factor does pressure change?`,
        correct: fmt(factor),
        distractors: [fmt(1 / factor), fmt(factor + 1), fmt(initialVolume)],
        explanation: `Boyle's law: P₂/P₁ = V₁/V₂ = ${finalVolume}/${initialVolume} = ${fmt(factor)}.`,
      };
    }
    return {
      stem: `A gas occupies ${initialVolume} L. Its volume is increased to ${finalVolume} L at constant temperature. Find the volume ratio.`,
      correct: fmt(factor),
      distractors: [fmt(1 / factor), fmt(finalVolume), fmt(initialVolume)],
      explanation: `V₂/V₁ = ${finalVolume}/${initialVolume} = ${fmt(factor)} (Boyle's law).`,
    };
  },
  (r, d) => {
    const enthalpy = between(r, 40, 300);
    const entropy = between(r, 10, 90);
    const temperature = between(r, 2, 9) * 100;
    const freeEnergy = enthalpy - (temperature * entropy) / 100;
    if (d === "hard") {
      return {
        stem: `For a reaction ΔH = ${enthalpy} kJ and ΔG = ${fmt(freeEnergy)} kJ at ${temperature} K. Find ΔS in J/K.`,
        correct: fmt(entropy * 10),
        distractors: [fmt(entropy), fmt(entropy * 20), fmt(enthalpy)],
        explanation: `ΔG = ΔH - TΔS, so TΔS = ${enthalpy} - ${fmt(freeEnergy)} = ${fmt((temperature * entropy) / 100)} kJ. ΔS = ${fmt(entropy * 10)} J/K.`,
      };
    }
    return {
      stem: `Find ΔG for a reaction with ΔH = ${enthalpy} kJ and TΔS = ${fmt((temperature * entropy) / 100)} kJ.`,
      correct: fmt(freeEnergy),
      distractors: [fmt(enthalpy + (temperature * entropy) / 100), fmt(enthalpy), fmt((temperature * entropy) / 100)],
      explanation: `ΔG = ΔH - TΔS = ${enthalpy} - ${fmt((temperature * entropy) / 100)} = ${fmt(freeEnergy)} kJ.`,
    };
  },
  (r, d) => {
    const halves = between(r, 2, 5);
    const initial = between(r, 8, 40);
    const remaining = initial / Math.pow(2, halves);
    if (d === "hard") {
      return {
        stem: `A radioactive sample falls to ${fmt(remaining)} g after ${halves} half-lives. Find the initial mass.`,
        correct: fmt(initial),
        distractors: [fmt(initial / 2), fmt(initial * 2), fmt(remaining)],
        explanation: `N = N₀/2ⁿ, so N₀ = ${fmt(remaining)} × 2^${halves} = ${fmt(initial)} g.`,
      };
    }
    return {
      stem: `A ${initial} g sample undergoes ${halves} half-lives. How much remains?`,
      correct: fmt(remaining),
      distractors: [fmt(initial / halves), fmt(initial - halves), fmt(initial / 2)],
      explanation: `N = N₀/2ⁿ = ${initial}/2^${halves} = ${fmt(remaining)} g.`,
    };
  },
  (r, d) => {
    const initialMolarity = between(r, 2, 12);
    const initialVolume = between(r, 2, 10);
    const finalVolume = initialVolume * between(r, 2, 5);
    const finalMolarity = (initialMolarity * initialVolume) / finalVolume;
    if (d === "hard") {
      return {
        stem: `A ${fmt(finalMolarity)} M solution was made by diluting to ${finalVolume} L. The stock was ${initialMolarity} M. Find the stock volume used.`,
        correct: fmt(initialVolume),
        distractors: [fmt(initialVolume + 1), fmt(finalVolume), fmt(initialVolume * 2)],
        explanation: `M₁V₁ = M₂V₂, so V₁ = ${fmt(finalMolarity)} × ${finalVolume}/${initialMolarity} = ${initialVolume} L.`,
      };
    }
    return {
      stem: `${initialVolume} L of ${initialMolarity} M solution is diluted to ${finalVolume} L. Find the final molarity.`,
      correct: fmt(finalMolarity),
      distractors: [fmt(initialMolarity), fmt(finalMolarity * 2), fmt(initialMolarity * initialVolume)],
      explanation: `M₁V₁ = M₂V₂, so M₂ = ${initialMolarity} × ${initialVolume}/${finalVolume} = ${fmt(finalMolarity)} M.`,
    };
  },
  (r, d) => {
    const molarMass = [58, 74, 98, 106, 180][between(r, 0, 4)];
    const nFactor = between(r, 1, 3);
    const equivalent = molarMass / nFactor;
    if (d === "hard") {
      return {
        stem: `A compound has equivalent weight ${fmt(equivalent)} g/eq and n-factor ${nFactor}. Find its molar mass.`,
        correct: fmt(molarMass),
        distractors: [fmt(molarMass / 2), fmt(molarMass + 1), fmt(equivalent)],
        explanation: `Molar mass = equivalent weight × n-factor = ${fmt(equivalent)} × ${nFactor} = ${molarMass} g/mol.`,
      };
    }
    return {
      stem: `Find the equivalent weight of a compound with molar mass ${molarMass} g/mol and n-factor ${nFactor}.`,
      correct: fmt(equivalent),
      distractors: [fmt(molarMass), fmt(equivalent + 1), fmt(molarMass * nFactor)],
      explanation: `Equivalent weight = molar mass / n-factor = ${molarMass}/${nFactor} = ${fmt(equivalent)} g/eq.`,
    };
  },
];

const mathematicsTemplates: Template[] = [
  (r, d) => {
    const sum = between(r, 5, 25);
    const product = between(r, 4, 40);
    const value = sum * sum - 2 * product;
    if (d === "hard") {
      return {
        stem: `The roots of x² - ${sum}x + ${product} = 0 are α and β. Find α² + β².`,
        correct: fmt(value),
        distractors: [fmt(sum * sum), fmt(sum * sum + 2 * product), fmt(product)],
        explanation: `α² + β² = (α + β)² - 2αβ = ${sum}² - 2×${product} = ${value}.`,
      };
    }
    return {
      stem: `For x² - ${sum}x + ${product} = 0, find the sum of the roots.`,
      correct: fmt(sum),
      distractors: [fmt(product), fmt(-sum), fmt(sum + product)],
      explanation: `For ax² + bx + c = 0, sum of roots = -b/a = ${sum}.`,
    };
  },
  (r, d) => {
    const first = between(r, 2, 15);
    const difference = between(r, 2, 9);
    const terms = between(r, 5, 20);
    const last = first + (terms - 1) * difference;
    const total = (terms * (first + last)) / 2;
    if (d === "hard") {
      return {
        stem: `An arithmetic progression has ${terms} terms, common difference ${difference} and last term ${last}. Find its first term.`,
        correct: fmt(first),
        distractors: [fmt(first + difference), fmt(last), fmt(terms)],
        explanation: `aₙ = a + (n-1)d, so a = ${last} - (${terms} - 1)×${difference} = ${first}.`,
      };
    }
    return {
      stem: `Find the sum of ${terms} terms of an AP with first term ${first} and common difference ${difference}.`,
      correct: fmt(total),
      distractors: [fmt(terms * first), fmt(total / 2), fmt(last)],
      explanation: `Sₙ = n/2 [2a + (n-1)d] = ${terms}/2 [2×${first} + ${terms - 1}×${difference}] = ${total}.`,
    };
  },
  (r, d) => {
    const coefficient = between(r, 2, 8);
    const power = between(r, 2, 4);
    const point = between(r, 1, 6);
    const value = coefficient * power * Math.pow(point, power - 1);
    if (d === "hard") {
      return {
        stem: `If f(x) = ${coefficient}x^${power}, find f'(${point}).`,
        correct: fmt(value),
        distractors: [fmt(coefficient * Math.pow(point, power)), fmt(value + coefficient), fmt(value / 2)],
        explanation: `f'(x) = ${coefficient * power}x^${power - 1}, so f'(${point}) = ${value}.`,
      };
    }
    return {
      stem: `Differentiate ${coefficient}x^${power} with respect to x and evaluate the coefficient of x^${power - 1}.`,
      correct: fmt(coefficient * power),
      distractors: [fmt(coefficient), fmt(power), fmt(coefficient + power)],
      explanation: `d/dx (axⁿ) = naxⁿ⁻¹ = ${power} × ${coefficient} x^${power - 1} = ${coefficient * power}x^${power - 1}.`,
    };
  },
  (r, d) => {
    const coefficient = between(r, 1, 6);
    const power = between(r, 1, 3);
    const upper = between(r, 2, 6);
    const value = (coefficient * Math.pow(upper, power + 1)) / (power + 1);
    if (d === "hard") {
      return {
        stem: `Evaluate ∫₀^${upper} ${coefficient}x^${power} dx.`,
        correct: fmt(value),
        distractors: [fmt(coefficient * Math.pow(upper, power)), fmt(value / 2), fmt(value + coefficient)],
        explanation: `∫axⁿ dx = axⁿ⁺¹/(n+1). At ${upper}: ${coefficient}×${upper}^${power + 1}/${power + 1} = ${fmt(value)}.`,
      };
    }
    return {
      stem: `Find the coefficient of x^${power + 1} in the integral of ${coefficient}x^${power}.`,
      correct: fmt(coefficient / (power + 1)),
      distractors: [fmt(coefficient), fmt(coefficient * (power + 1)), fmt(power + 1)],
      explanation: `∫axⁿ dx = axⁿ⁺¹/(n+1), so the coefficient is ${coefficient}/${power + 1} = ${fmt(coefficient / (power + 1))}.`,
    };
  },
  (r, d) => {
    const total = [10, 15, 20][between(r, 0, 2)];
    const choose = between(r, 2, 4);
    const numerator = factorial(choose) * Math.pow(2, choose);
    const combinations = Math.round(numerator / factorial(choose));
    if (d === "hard") {
      return {
        stem: `From ${total} students, ${choose} are chosen and each can join one of two teams. How many assignments are possible?`,
        correct: fmt(Math.pow(2, choose)),
        distractors: [fmt(combinations), fmt(choose * 2), fmt(total)],
        explanation: `Each of the ${choose} chosen students has 2 team choices: 2^${choose} = ${Math.pow(2, choose)}.`,
      };
    }
    return {
      stem: `In how many ways can ${choose} objects be arranged among themselves?`,
      correct: fmt(factorial(choose)),
      distractors: [fmt(choose * choose), fmt(factorial(choose) / 2), fmt(choose)],
      explanation: `${choose}! = ${factorial(choose)} permutations.`,
    };
  },
  (r, d) => {
    const [a, b] = [[3, 4], [5, 12], [6, 8], [8, 15]][between(r, 0, 3)];
    const modulus = Math.sqrt(a * a + b * b);
    if (d === "hard") {
      return {
        stem: `A complex number has modulus ${modulus} and real part ${a}. Find its imaginary part.`,
        correct: fmt(b),
        distractors: [fmt(a), fmt(modulus), fmt(b + 1)],
        explanation: `|z|² = a² + b², so b = √((${modulus})² - ${a}²) = ${b}.`,
      };
    }
    return {
      stem: `Find the modulus of ${a} + ${b}i.`,
      correct: fmt(modulus),
      distractors: [fmt(a + b), fmt(a), fmt(b)],
      explanation: `|z| = √(a² + b²) = √(${a}² + ${b}²) = ${modulus}.`,
    };
  },
  (r, diff) => {
    const a = between(r, 2, 9);
    const b = between(r, 2, 9);
    const c = between(r, 2, 9);
    const d = between(r, 2, 9);
    const determinant = a * d - b * c;
    if (diff === "hard") {
      return {
        stem: `If | ${a}  ${b} ; ${c}  ${d} | = ${determinant} and a = ${a}, d = ${d}, b = ${b}, find c.`,
        correct: fmt(c),
        distractors: [fmt(c + 1), fmt(d), fmt(b)],
        explanation: `ad - bc = ${a}×${d} - ${b}c = ${determinant}, so ${b}c = ${a * d - determinant} and c = ${c}.`,
      };
    }
    return {
      stem: `Evaluate the determinant | ${a}  ${b} ; ${c}  ${d} |.`,
      correct: fmt(determinant),
      distractors: [fmt(a * d + b * c), fmt(a + d), fmt(b * c)],
      explanation: `Determinant = ad - bc = ${a}×${d} - ${b}×${c} = ${determinant}.`,
    };
  },
  (r, d) => {
    const a = between(r, 2, 15);
    if (d === "hard") {
      return {
        stem: `Evaluate lim(x→${a}) (x² - ${a * a})/(x - ${a}).`,
        correct: fmt(2 * a),
        distractors: [fmt(a), fmt(a * a), fmt(2 * a + 1)],
        explanation: `(x² - a²)/(x - a) = x + a, so the limit is ${a} + ${a} = ${2 * a}.`,
      };
    }
    return {
      stem: `Evaluate lim(x→${a}) (x - ${a}).`,
      correct: fmt(0),
      distractors: [fmt(a), fmt(2 * a), fmt(1)],
      explanation: `Direct substitution gives ${a} - ${a} = 0.`,
    };
  },
  (r, d) => {
    const numerator = [3, 5, 8, 12][between(r, 0, 3)];
    const denominator = [4, 13, 17, 13][between(r, 0, 3)];
    const cos = Math.sqrt(denominator * denominator - numerator * numerator);
    if (d === "hard") {
      return {
        stem: `If sin θ = ${numerator}/${denominator} and θ is acute, find tan θ.`,
        correct: fmt(numerator / cos),
        distractors: [fmt(cos / numerator), fmt(numerator), fmt(denominator)],
        explanation: `cos θ = √(${denominator}² - ${numerator}²)/${denominator} = ${cos}/${denominator}, so tan θ = ${numerator}/${cos} = ${fmt(numerator / cos)}.`,
      };
    }
    return {
      stem: `If sin θ = ${numerator}/${denominator}, find cosec θ.`,
      correct: fmt(denominator / numerator),
      distractors: [fmt(numerator / denominator), fmt(denominator), fmt(numerator)],
      explanation: `cosec θ = 1/sin θ = ${denominator}/${numerator} = ${fmt(denominator / numerator)}.`,
    };
  },
  (r, d) => {
    const x1 = between(r, 1, 9);
    const y1 = between(r, 1, 9);
    const x2 = x1 + between(r, 1, 8);
    const y2 = y1 + between(r, 1, 8);
    const slope = (y2 - y1) / (x2 - x1);
    if (d === "hard") {
      return {
        stem: `A line through (${x1}, ${y1}) has slope ${fmt(slope)}. Find its y-intercept.`,
        correct: fmt(y1 - slope * x1),
        distractors: [fmt(y1), fmt(x1), fmt(y1 + slope * x1)],
        explanation: `y = mx + c, so c = ${y1} - ${fmt(slope)}×${x1} = ${fmt(y1 - slope * x1)}.`,
      };
    }
    return {
      stem: `Find the slope of the line through (${x1}, ${y1}) and (${x2}, ${y2}).`,
      correct: fmt(slope),
      distractors: [fmt((x2 - x1) / (y2 - y1)), fmt(y2 - y1), fmt(x2 - x1)],
      explanation: `m = (y₂ - y₁)/(x₂ - x₁) = ${y2 - y1}/${x2 - x1} = ${fmt(slope)}.`,
    };
  },
];

const biologyTemplates: Template[] = [
  (r, d) => {
    const q = [0.2, 0.3, 0.4, 0.6][between(r, 0, 3)];
    const p = 1 - q;
    const hetero = 2 * p * q;
    if (d === "hard") {
      return {
        stem: `In a Hardy-Weinberg population, ${fmt(hetero * 100)}% are heterozygotes and q = ${fmt(q)}. Find p.`,
        correct: fmt(p),
        distractors: [fmt(q), fmt(hetero), fmt(p + q)],
        explanation: `p + q = 1, so p = 1 - ${fmt(q)} = ${fmt(p)}.`,
      };
    }
    return {
      stem: `In a Hardy-Weinberg population, the recessive allele frequency is ${fmt(q)}. Find the heterozygote frequency.`,
      correct: fmt(hetero),
      distractors: [fmt(q * q), fmt(p), fmt(2 * q)],
      explanation: `Heterozygotes = 2pq = 2 × ${fmt(p)} × ${fmt(q)} = ${fmt(hetero)}.`,
    };
  },
  (r, d) => {
    const initial = between(r, 10, 100);
    const cycles = between(r, 2, 6);
    const final = initial * Math.pow(2, cycles);
    if (d === "hard") {
      return {
        stem: `A bacterial culture reaches ${final} cells after ${cycles} doublings. Find the initial count.`,
        correct: fmt(initial),
        distractors: [fmt(initial * 2), fmt(final / cycles), fmt(initial / 2)],
        explanation: `N = N₀ × 2ⁿ, so N₀ = ${final}/2^${cycles} = ${initial}.`,
      };
    }
    return {
      stem: `A culture of ${initial} bacteria doubles ${cycles} times. Find the final count.`,
      correct: fmt(final),
      distractors: [fmt(initial * cycles * 2), fmt(initial * cycles), fmt(initial * (cycles + 1))],
      explanation: `N = N₀ × 2ⁿ = ${initial} × 2^${cycles} = ${final}.`,
    };
  },
  (r, d) => {
    const glucose = between(r, 2, 12);
    const atp = glucose * 38;
    if (d === "hard") {
      return {
        stem: `A cell produces ${atp} ATP molecules via aerobic respiration. How many glucose molecules were used?`,
        correct: fmt(glucose),
        distractors: [fmt(glucose * 2), fmt(atp / 2), fmt(glucose / 2)],
        explanation: `Each glucose yields about 38 ATP, so ${atp}/38 = ${glucose} glucose molecules.`,
      };
    }
    return {
      stem: `How many ATP molecules are produced from ${glucose} glucose molecules in aerobic respiration?`,
      correct: fmt(atp),
      distractors: [fmt(glucose * 2), fmt(glucose * 36), fmt(atp / 2)],
      explanation: `One glucose gives about 38 ATP, so ${glucose} × 38 = ${atp} ATP.`,
    };
  },
  (r, d) => {
    const co2 = between(r, 6, 60);
    const glucose = co2 / 6;
    if (d === "hard") {
      return {
        stem: `A leaf fixes ${co2} mol of CO₂. How many moles of glucose can be formed?`,
        correct: fmt(glucose),
        distractors: [fmt(co2), fmt(co2 / 12), fmt(glucose * 2)],
        explanation: `6CO₂ → C₆H₁₂O₆, so ${co2}/6 = ${fmt(glucose)} mol glucose.`,
      };
    }
    return {
      stem: `Photosynthesis uses ${co2} mol of CO₂. How many glucose units does that represent?`,
      correct: fmt(glucose),
      distractors: [fmt(co2 / 2), fmt(co2), fmt(glucose + 1)],
      explanation: `6 mol CO₂ make 1 mol glucose: ${co2}/6 = ${fmt(glucose)}.`,
    };
  },
  (r, d) => {
    const copies = between(r, 2, 6);
    const molecules = Math.pow(2, copies);
    if (d === "hard") {
      return {
        stem: `After ${copies} rounds of DNA replication, ${molecules} double-stranded molecules exist. How many rounds occurred?`,
        correct: fmt(copies),
        distractors: [fmt(molecules / 2), fmt(copies * 2), fmt(molecules)],
        explanation: `Each round doubles the count: 2ⁿ = ${molecules}, so n = ${copies}.`,
      };
    }
    return {
      stem: `One DNA molecule replicates ${copies} times. How many double-stranded molecules result?`,
      correct: fmt(molecules),
      distractors: [fmt(copies * 2), fmt(molecules / 2), fmt(copies)],
      explanation: `Replication is exponential: 2^${copies} = ${molecules} molecules.`,
    };
  },
  (r, d) => {
    const children = between(r, 4, 20);
    const affected = children / 4;
    if (d === "hard") {
      return {
        stem: `Two heterozygous parents have ${children} children. How many are expected to show the recessive trait?`,
        correct: fmt(affected),
        distractors: [fmt(children / 2), fmt(children), fmt(children / 3)],
        explanation: `Aa × Aa gives 1/4 recessive offspring: ${children}/4 = ${fmt(affected)}.`,
      };
    }
    return {
      stem: `In a monohybrid cross between two heterozygotes, what fraction of offspring shows the recessive phenotype?`,
      correct: "1/4",
      distractors: ["1/2", "3/4", "1/3"],
      explanation: `The genotypic ratio is 1:2:1, so 1 out of 4 offspring is recessive: 1/4.`,
    };
  },
  (r, d) => {
    const rise = between(r, 1, 4);
    const factor = Math.pow(2, rise);
    if (d === "hard") {
      return {
        stem: `An enzyme reaction has Q₁₀ = 2 and its rate rises ${factor} times. By how many degrees did temperature increase?`,
        correct: fmt(rise * 10),
        distractors: [fmt(rise), fmt(rise * 5), fmt(factor * 10)],
        explanation: `Rate factor = Q₁₀^(ΔT/10) = 2^(ΔT/10) = ${factor}, so ΔT = ${rise * 10}°C.`,
      };
    }
    return {
      stem: `An enzyme's Q₁₀ is 2. By what factor does its rate rise for a ${rise * 10}°C increase?`,
      correct: fmt(factor),
      distractors: [fmt(rise), fmt(rise * 2), fmt(factor / 2)],
      explanation: `For every 10°C the rate doubles, so for ${rise * 10}°C it rises 2^${rise} = ${factor} times.`,
    };
  },
  (r, d) => {
    const outside = between(r, 1, 9);
    const inside = outside + between(r, 2, 8);
    if (d === "hard") {
      return {
        stem: `A cell has internal solute concentration ${inside}% and is placed in ${outside}% solution. Which way does water move?`,
        correct: "Into the cell",
        distractors: ["Out of the cell", "No movement", "Both ways equally"],
        explanation: `The outside solution (${outside}%) is hypotonic relative to ${inside}%, so water enters the cell by osmosis.`,
      };
    }
    return {
      stem: `A cell with ${inside}% solute is placed in ${outside}% solute solution. The external solution is:`,
      correct: "Hypotonic",
      distractors: ["Hypertonic", "Isotonic", "Saturated"],
      explanation: `${outside}% is lower than ${inside}%, so the outside solution is hypotonic.`,
    };
  },
];

const generalTemplates: Template[] = [
  (r, d) => {
    const percent = between(r, 5, 40);
    const value = between(r, 20, 200);
    const result = (percent * value) / 100;
    if (d === "hard") {
      return {
        stem: `${fmt(result)} is ${percent}% of a number. Find the number.`,
        correct: fmt(value),
        distractors: [fmt(value / 2), fmt(value * 2), fmt(result)],
        explanation: `Number = ${fmt(result)} × 100/${percent} = ${value}.`,
      };
    }
    return {
      stem: `Find ${percent}% of ${value}.`,
      correct: fmt(result),
      distractors: [fmt(percent + value), fmt(value - percent), fmt(result * 2)],
      explanation: `${percent}% of ${value} = ${percent}/100 × ${value} = ${fmt(result)}.`,
    };
  },
  (r, d) => {
    const cost = between(r, 100, 900);
    const profit = between(r, 5, 30);
    const selling = cost + (cost * profit) / 100;
    if (d === "hard") {
      return {
        stem: `An article is sold for ${fmt(selling)} at ${profit}% profit. Find the cost price.`,
        correct: fmt(cost),
        distractors: [fmt(selling - profit), fmt(selling / 2), fmt(cost + profit)],
        explanation: `CP = SP × 100/(100 + profit%) = ${fmt(selling)} × 100/${100 + profit} = ${cost}.`,
      };
    }
    return {
      stem: `An article costing ${cost} is sold at ${profit}% profit. Find the selling price.`,
      correct: fmt(selling),
      distractors: [fmt(cost + profit), fmt(cost - profit), fmt(cost * 2)],
      explanation: `SP = CP × (100 + ${profit})/100 = ${cost} × ${100 + profit}/100 = ${fmt(selling)}.`,
    };
  },
  (r, d) => {
    const total = between(r, 60, 600);
    const first = between(r, 1, 5);
    const second = between(r, 2, 6);
    const shareA = (total * first) / (first + second);
    const shareB = total - shareA;
    if (d === "hard") {
      return {
        stem: `Two shares are in the ratio ${first}:${second}. If the smaller share is ${fmt(Math.min(shareA, shareB))}, find the total.`,
        correct: fmt(total),
        distractors: [fmt(total / 2), fmt(total * 2), fmt(Math.max(shareA, shareB))],
        explanation: `Total parts = ${first + second}. One part = ${fmt(Math.min(shareA, shareB))}/${Math.min(first, second)}, so total = ${fmt(total)}.`,
      };
    }
    return {
      stem: `Divide ${total} in the ratio ${first}:${second}. Find the larger share.`,
      correct: fmt(Math.max(shareA, shareB)),
      distractors: [fmt(Math.min(shareA, shareB)), fmt(total), fmt(total / 2)],
      explanation: `Total parts = ${first + second}, so larger share = ${total} × ${Math.max(first, second)}/${first + second} = ${fmt(Math.max(shareA, shareB))}.`,
    };
  },
  (r, d) => {
    const speed = between(r, 20, 90);
    const hours = between(r, 2, 9);
    const distance = speed * hours;
    if (d === "hard") {
      return {
        stem: `A train covers ${distance} km in ${hours} hours. Find its speed.`,
        correct: fmt(speed),
        distractors: [fmt(speed + 10), fmt(distance / 2), fmt(speed * 2)],
        explanation: `Speed = distance/time = ${distance}/${hours} = ${speed} km/h.`,
      };
    }
    return {
      stem: `A vehicle travels at ${speed} km/h for ${hours} hours. Find the distance.`,
      correct: fmt(distance),
      distractors: [fmt(speed + hours), fmt(distance / 2), fmt(speed * 2)],
      explanation: `Distance = speed × time = ${speed} × ${hours} = ${distance} km.`,
    };
  },
  (r, d) => {
    const daysA = between(r, 4, 20);
    const daysB = between(r, 4, 20);
    const together = (daysA * daysB) / (daysA + daysB);
    if (d === "hard") {
      return {
        stem: `A and B together finish a job in ${fmt(together)} days. A alone takes ${daysA} days. How long does B alone take?`,
        correct: fmt(daysB),
        distractors: [fmt(daysA), fmt(daysB / 2), fmt(daysA + daysB)],
        explanation: `1/B = 1/${fmt(together)} - 1/${daysA}, so B = ${daysB} days.`,
      };
    }
    return {
      stem: `A takes ${daysA} days and B takes ${daysB} days to finish a job alone. How long do they take together?`,
      correct: fmt(together),
      distractors: [fmt(daysA + daysB), fmt((daysA + daysB) / 2), fmt(daysA * daysB)],
      explanation: `Together: 1/${daysA} + 1/${daysB} = ${fmt(1 / daysA + 1 / daysB)}, so time = ${fmt(together)} days.`,
    };
  },
  (r, d) => {
    const principal = between(r, 100, 1000) * 10;
    const rate = between(r, 2, 12);
    const years = between(r, 1, 5);
    const interest = (principal * rate * years) / 100;
    if (d === "hard") {
      return {
        stem: `Simple interest of ${fmt(interest)} is earned at ${rate}% for ${years} years. Find the principal.`,
        correct: fmt(principal),
        distractors: [fmt(principal / 2), fmt(principal * 2), fmt(interest)],
        explanation: `P = SI × 100/(R × T) = ${fmt(interest)} × 100/(${rate} × ${years}) = ${principal}.`,
      };
    }
    return {
      stem: `Find the simple interest on ${principal} at ${rate}% for ${years} years.`,
      correct: fmt(interest),
      distractors: [fmt(principal), fmt(interest / 2), fmt(principal + interest)],
      explanation: `SI = PRT/100 = ${principal} × ${rate} × ${years}/100 = ${fmt(interest)}.`,
    };
  },
  (r, d) => {
    const start = between(r, 2, 12);
    const step = between(r, 2, 9);
    const next = start + 4 * step;
    if (d === "hard") {
      return {
        stem: `In the series ${start}, ${start + step}, ${start + 2 * step}, ${start + 3 * step}, ..., which term equals ${next}?`,
        correct: fmt(5),
        distractors: [fmt(4), fmt(6), fmt(next)],
        explanation: `aₙ = ${start} + (n-1)×${step}. Solving gives n = 5, so ${next} is the 5th term.`,
      };
    }
    return {
      stem: `Find the next term: ${start}, ${start + step}, ${start + 2 * step}, ${start + 3 * step}, ...`,
      correct: fmt(next),
      distractors: [fmt(next + step), fmt(next - step), fmt(start + 5 * step)],
      explanation: `The common difference is ${step}, so the next term is ${start + 3 * step} + ${step} = ${next}.`,
    };
  },
  (r, d) => {
    const total = between(r, 20, 80);
    const passed = between(r, 8, total - 2);
    const percentage = (passed * 100) / total;
    if (d === "hard") {
      return {
        stem: `${passed} students passed, which is ${fmt(percentage)}% of the class. How many students are in the class?`,
        correct: fmt(total),
        distractors: [fmt(passed), fmt(total / 2), fmt(passed + total)],
        explanation: `Total = passed × 100/percentage = ${passed} × 100/${fmt(percentage)} = ${total}.`,
      };
    }
    return {
      stem: `Out of ${total} students, ${passed} passed. Find the pass percentage.`,
      correct: fmt(percentage),
      distractors: [fmt(100 - percentage), fmt(passed), fmt(total - passed)],
      explanation: `Pass % = ${passed}/${total} × 100 = ${fmt(percentage)}%.`,
    };
  },
];

function factorial(value: number) {
  let result = 1;
  for (let index = 2; index <= value; index += 1) result *= index;
  return result;
}

const templatesBySubject: Record<Subject, Template[]> = {
  Physics: physicsTemplates,
  Chemistry: chemistryTemplates,
  Mathematics: mathematicsTemplates,
  Biology: biologyTemplates,
  General: generalTemplates,
};

const examConfigs: ExamConfig[] = [
  {
    slug: "jee-main",
    name: "JEE Main",
    total: 2100,
    hardShare: 0.12,
    subjects: [
      { subject: "Physics", weight: 5, topics: ["Kinematics", "Laws of Motion", "Work, Energy & Power", "Gravitation", "Current Electricity", "Waves", "Thermodynamics", "Ray Optics"] },
      { subject: "Chemistry", weight: 5, topics: ["Some Basic Concepts", "Atomic Structure", "Chemical Bonding", "States of Matter", "Chemical Equilibrium", "Redox Reactions", "Solutions", "Electrochemistry"] },
      { subject: "Mathematics", weight: 5, topics: ["Quadratic Equations", "Sequences & Series", "Straight Lines", "Matrices & Determinants", "Limits", "Integrals", "Probability", "Complex Numbers"] },
    ],
    pyqYears: [2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026],
  },
  {
    slug: "jee-advanced",
    name: "JEE Advanced",
    total: 1500,
    hardShare: 0.32,
    subjects: [
      { subject: "Physics", weight: 5, topics: ["Rotational Motion", "Gravitation", "Electrostatics", "Moving Charges & Magnetism", "Ray Optics", "Wave Optics", "Oscillations", "Thermodynamics"] },
      { subject: "Chemistry", weight: 5, topics: ["Chemical Bonding", "Chemical Equilibrium", "Ionic Equilibrium", "Electrochemistry", "Chemical Kinetics", "Coordination Compounds", "Organic Chemistry Basics", "Thermodynamics"] },
      { subject: "Mathematics", weight: 5, topics: ["Complex Numbers", "Matrices & Determinants", "Definite Integrals", "Differential Equations", "Vectors", "Three Dimensional Geometry", "Probability", "Conic Sections"] },
    ],
    pyqYears: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025],
  },
  {
    slug: "neet",
    name: "NEET UG",
    total: 2100,
    hardShare: 0.14,
    subjects: [
      { subject: "Physics", weight: 4, topics: ["Kinematics", "Laws of Motion", "Work, Energy & Power", "Gravitation", "Current Electricity", "Waves", "Ray Optics", "Thermodynamics"] },
      { subject: "Chemistry", weight: 4, topics: ["Some Basic Concepts", "Atomic Structure", "Chemical Bonding", "States of Matter", "Chemical Equilibrium", "Redox Reactions", "Solutions", "Biomolecules"] },
      { subject: "Biology", weight: 7, topics: ["Cell Biology", "Plant Physiology", "Human Physiology", "Genetics", "Ecology", "Evolution", "Molecular Basis of Inheritance", "Human Reproduction"] },
    ],
    pyqYears: [2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025],
  },
  {
    slug: "cbse-12",
    name: "CBSE Class 12",
    total: 1700,
    hardShare: 0.1,
    subjects: [
      { subject: "Physics", weight: 3, topics: ["Electrostatics", "Current Electricity", "Moving Charges & Magnetism", "Ray Optics", "Wave Optics", "Atoms", "Nuclei", "Semiconductor Electronics"] },
      { subject: "Chemistry", weight: 3, topics: ["Some Basic Concepts", "Solutions", "Electrochemistry", "Chemical Kinetics", "Coordination Compounds", "Alcohols, Phenols & Ethers", "Amines", "Biomolecules"] },
      { subject: "Mathematics", weight: 3, topics: ["Matrices & Determinants", "Application of Derivatives", "Integrals", "Probability", "Vectors", "Three Dimensional Geometry", "Differential Equations", "Limits"] },
      { subject: "Biology", weight: 3, topics: ["Genetics", "Evolution", "Human Reproduction", "Reproduction in Plants", "Molecular Basis of Inheritance", "Ecology", "Biotechnology", "Cell Biology"] },
    ],
    pyqYears: [2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025],
  },
  {
    slug: "cbse-11",
    name: "CBSE Class 11",
    total: 1300,
    hardShare: 0.08,
    subjects: [
      { subject: "Physics", weight: 3, topics: ["Units & Measurements", "Kinematics", "Laws of Motion", "Work, Energy & Power", "Rotational Motion", "Gravitation", "Oscillations", "Waves"] },
      { subject: "Chemistry", weight: 3, topics: ["Some Basic Concepts", "Atomic Structure", "Chemical Bonding", "States of Matter", "Thermodynamics", "Chemical Equilibrium", "Redox Reactions", "Organic Chemistry Basics"] },
      { subject: "Mathematics", weight: 3, topics: ["Sets, Relations & Functions", "Trigonometry", "Complex Numbers", "Quadratic Equations", "Sequences & Series", "Straight Lines", "Conic Sections", "Permutations & Combinations"] },
      { subject: "Biology", weight: 2, topics: ["Cell Biology", "Biomolecules", "Plant Physiology", "Human Physiology", "Diversity in Living World", "Ecology", "Respiration", "Digestion & Absorption"] },
    ],
    pyqYears: [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025],
  },
  {
    slug: "cbse-10",
    name: "CBSE Class 10",
    total: 1100,
    hardShare: 0.06,
    subjects: [
      { subject: "Physics", weight: 2, topics: ["Electricity", "Light", "Magnetic Effects", "Work, Energy & Power", "Gravitation", "Waves"] },
      { subject: "Chemistry", weight: 2, topics: ["Chemical Reactions", "Acids, Bases & Salts", "Metals & Non-metals", "Carbon Compounds", "Some Basic Concepts", "Solutions"] },
      { subject: "Biology", weight: 2, topics: ["Life Processes", "Control & Coordination", "Reproduction", "Heredity & Evolution", "Our Environment", "Cell Biology"] },
      { subject: "Mathematics", weight: 3, topics: ["Real Numbers", "Polynomials", "Linear Equations", "Quadratic Equations", "Arithmetic Progressions", "Statistics", "Probability", "Trigonometry"] },
      { subject: "General", weight: 2, topics: ["Resources & Development", "Federalism", "Political Parties", "Money & Credit", "Globalisation", "General Knowledge"] },
    ],
    pyqYears: [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025],
  },
  {
    slug: "cuet",
    name: "CUET UG",
    total: 1500,
    hardShare: 0.08,
    subjects: [
      { subject: "General", weight: 5, topics: ["General Knowledge", "Logical Reasoning", "Quantitative Aptitude", "English Language", "Current Affairs"] },
      { subject: "Physics", weight: 2, topics: ["Kinematics", "Work, Energy & Power", "Current Electricity", "Waves", "Ray Optics", "Thermodynamics"] },
      { subject: "Chemistry", weight: 2, topics: ["Some Basic Concepts", "Atomic Structure", "Chemical Bonding", "Solutions", "Redox Reactions", "Thermodynamics"] },
      { subject: "Mathematics", weight: 2, topics: ["Quadratic Equations", "Sequences & Series", "Matrices & Determinants", "Probability", "Statistics", "Trigonometry"] },
      { subject: "Biology", weight: 2, topics: ["Cell Biology", "Genetics", "Plant Physiology", "Human Physiology", "Ecology", "Evolution"] },
    ],
    pyqYears: [2019, 2020, 2021, 2022, 2023, 2024, 2025],
  },
  {
    slug: "bitsat",
    name: "BITSAT",
    total: 1300,
    hardShare: 0.12,
    subjects: [
      { subject: "Physics", weight: 4, topics: ["Kinematics", "Laws of Motion", "Work, Energy & Power", "Current Electricity", "Waves", "Thermodynamics", "Ray Optics", "Oscillations"] },
      { subject: "Chemistry", weight: 4, topics: ["Some Basic Concepts", "Atomic Structure", "Chemical Bonding", "States of Matter", "Chemical Equilibrium", "Redox Reactions", "Solutions", "Chemical Kinetics"] },
      { subject: "Mathematics", weight: 4, topics: ["Quadratic Equations", "Sequences & Series", "Matrices & Determinants", "Limits", "Probability", "Trigonometry", "Straight Lines", "Complex Numbers"] },
      { subject: "General", weight: 2, topics: ["Logical Reasoning", "Quantitative Aptitude", "English Language", "General Knowledge"] },
    ],
    pyqYears: [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025],
  },
  {
    slug: "nda",
    name: "NDA",
    total: 1100,
    hardShare: 0.08,
    subjects: [
      { subject: "Mathematics", weight: 5, topics: ["Quadratic Equations", "Sequences & Series", "Straight Lines", "Trigonometry", "Matrices & Determinants", "Probability", "Statistics", "Limits"] },
      { subject: "General", weight: 3, topics: ["General Knowledge", "Logical Reasoning", "Quantitative Aptitude", "English Language", "Current Affairs"] },
    ],
    pyqYears: [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025],
  },
  {
    slug: "olympiads",
    name: "Olympiads",
    total: 1200,
    hardShare: 0.4,
    subjects: [
      { subject: "Physics", weight: 3, topics: ["Rotational Motion", "Electrostatics", "Moving Charges & Magnetism", "Wave Optics", "Thermodynamics", "Oscillations", "Gravitation", "Fluid Mechanics"] },
      { subject: "Chemistry", weight: 2, topics: ["Chemical Bonding", "Chemical Equilibrium", "Ionic Equilibrium", "Electrochemistry", "Coordination Compounds", "Organic Chemistry Basics"] },
      { subject: "Mathematics", weight: 3, topics: ["Complex Numbers", "Matrices & Determinants", "Definite Integrals", "Differential Equations", "Vectors", "Conic Sections", "Permutations & Combinations", "Probability"] },
      { subject: "Biology", weight: 2, topics: ["Genetics", "Molecular Basis of Inheritance", "Ecology", "Evolution", "Cell Biology", "Plant Physiology"] },
    ],
    pyqYears: [2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025],
  },
  {
    slug: "imucet",
    name: "IMUCET",
    total: 1200,
    hardShare: 0.12,
    subjects: [
      { subject: "General", weight: 4, topics: ["English", "General Aptitude", "Logical Reasoning", "Current Affairs"] },
      { subject: "Physics", weight: 3, topics: ["Kinematics", "Laws of Motion", "Work, Energy & Power", "Gravitation", "Current Electricity", "Waves", "Thermodynamics"] },
      { subject: "Chemistry", weight: 3, topics: ["Some Basic Concepts", "Atomic Structure", "Chemical Bonding", "States of Matter", "Chemical Equilibrium", "Redox Reactions", "Solutions"] },
      { subject: "Mathematics", weight: 3, topics: ["Quadratic Equations", "Sequences & Series", "Straight Lines", "Matrices & Determinants", "Limits", "Probability", "Trigonometry"] },
    ],
    pyqYears: [2020, 2021, 2022, 2023, 2024, 2025, 2026],
  },
  {
    slug: "state-cet",
    name: "State CETs",
    total: 1200,
    hardShare: 0.1,
    subjects: [
      { subject: "Physics", weight: 3, topics: ["Kinematics", "Laws of Motion", "Work, Energy & Power", "Gravitation", "Current Electricity", "Waves", "Ray Optics", "Thermodynamics"] },
      { subject: "Chemistry", weight: 3, topics: ["Some Basic Concepts", "Atomic Structure", "Chemical Bonding", "States of Matter", "Chemical Equilibrium", "Redox Reactions", "Solutions", "Electrochemistry"] },
      { subject: "Mathematics", weight: 3, topics: ["Quadratic Equations", "Sequences & Series", "Straight Lines", "Matrices & Determinants", "Limits", "Probability", "Trigonometry", "Complex Numbers"] },
      { subject: "Biology", weight: 3, topics: ["Cell Biology", "Plant Physiology", "Human Physiology", "Genetics", "Ecology", "Evolution", "Respiration", "Biotechnology"] },
    ],
    pyqYears: [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025],
  },
];

const prefixes: Record<Subject, string> = {
  Physics: "phy",
  Chemistry: "chem",
  Mathematics: "math",
  Biology: "bio",
  General: "gen",
};

const xpByDifficulty: Record<Difficulty, number> = { easy: 30, medium: 40, hard: 60 };

function buildQuestions(): Question[] {
  const questions: Question[] = [];
  const seenPrompts = new Set<string>();
  const counters: Record<Subject, number> = {
    Physics: 100000,
    Chemistry: 200000,
    Mathematics: 300000,
    Biology: 400000,
    General: 500000,
  };

  for (const exam of examConfigs) {
    const totalWeight = exam.subjects.reduce((sum, item) => sum + item.weight, 0);
    for (let index = 0; index < exam.total; index += 1) {
      const r = mulberry32(hashSeed(`${exam.slug}|${index}|padhle`));
      let pointer = index % totalWeight;
      let config = exam.subjects[exam.subjects.length - 1];
      for (const item of exam.subjects) {
        if (pointer < item.weight) {
          config = item;
          break;
        }
        pointer -= item.weight;
      }
      const roll = r();
      const difficulty: Difficulty = roll < exam.hardShare ? "hard" : roll < exam.hardShare + 0.38 ? "medium" : "easy";
      const templates = templatesBySubject[config.subject];
      const template = templates[(index + config.weight) % templates.length];
      const topic = config.topics[index % config.topics.length];
      const pyq = index % 5 === 0;
      const pyqYear = pyq ? exam.pyqYears[index % exam.pyqYears.length] : undefined;
      const rawDraft = template(r, difficulty);
      const draft = bookify(rawDraft, config.subject, topic, exam.slug, index);
      const prompt = draft.stem;
      if (seenPrompts.has(prompt)) continue;
      seenPrompts.add(prompt);
      const { options, answer } = optionSet(r, draft.correct, draft.distractors);
      if (answer < 0 || options.length < 4) continue;
      const subject = config.subject;
      counters[subject] += 1;
      questions.push({
        id: `${prefixes[subject]}-${counters[subject]}`,
        subject,
        topic,
        difficulty,
        prompt,
        options,
        answer,
        explanation: draft.explanation,
        xp: xpByDifficulty[difficulty],
        examSlugs: [exam.slug],
        pyqYear,
        pyqPaper: pyq ? `${exam.name} • Pattern ${pyqYear}` : undefined,
        source: pyq ? "pyq-style" : "original",
      });
    }
  }
  return questions;
}

export const forgedQuestions = buildQuestions();

export const forgedStats = () => ({
  total: forgedQuestions.length,
  byExam: forgedQuestions.reduce<Record<string, number>>((acc, question) => {
    const slug = question.examSlugs?.[0] ?? "unknown";
    acc[slug] = (acc[slug] ?? 0) + 1;
    return acc;
  }, {}),
  pyq: forgedQuestions.filter((question) => question.source === "pyq-style").length,
});
