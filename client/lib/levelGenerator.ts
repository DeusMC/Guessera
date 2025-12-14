export interface GeneratedLevel {
  id: number;
  name: string;
  range: [number, number];
  maxAttempts: number | null;
  timeLimit: number | null;
  twist: string;
  description: string;
  modifiers: string[];
  isGenerated: boolean;
  seed: number;
}

const TWIST_POOL = [
  "standard",
  "distance",
  "temperature",
  "reverse",
  "silent",
  "moving",
  "deception",
  "timed",
  "simon",
  "mastermind",
  "hangman",
  "blackjack",
  "minesweeper",
  "wheel",
] as const;

const MODIFIER_POOL = [
  { name: "narrowing", description: "Range shrinks after each guess" },
  { name: "expanding", description: "Range expands on wrong guesses" },
  { name: "fog", description: "Feedback fades over time" },
  { name: "echo", description: "Previous feedback repeats randomly" },
  { name: "mirror", description: "Your guess is mirrored around center" },
  { name: "double", description: "Must guess two numbers correctly" },
  { name: "streak", description: "Bonus attempts for consecutive close guesses" },
  { name: "penalty", description: "Wrong guesses reduce max attempts" },
  { name: "bonus", description: "Close guesses reveal extra hints" },
  { name: "gravity", description: "Target slowly falls toward minimum" },
] as const;

const NAME_PREFIXES = [
  "Twisted", "Chaotic", "Mystic", "Quantum", "Shadow",
  "Crystal", "Thunder", "Cosmic", "Phantom", "Blazing",
  "Frozen", "Electric", "Ancient", "Digital", "Neon",
];

const NAME_SUFFIXES = [
  "Challenge", "Trial", "Gauntlet", "Arena", "Puzzle",
  "Quest", "Maze", "Cipher", "Riddle", "Enigma",
  "Storm", "Vortex", "Realm", "Zone", "Dimension",
];

function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 1103515245 + 12345) & 0x7fffffff;
    return state / 0x7fffffff;
  };
}

function generateName(random: () => number): string {
  const prefix = NAME_PREFIXES[Math.floor(random() * NAME_PREFIXES.length)];
  const suffix = NAME_SUFFIXES[Math.floor(random() * NAME_SUFFIXES.length)];
  return `${prefix} ${suffix}`;
}

function generateDescription(twist: string, modifiers: string[]): string {
  const twistDescriptions: Record<string, string> = {
    standard: "Classic guessing",
    distance: "Distance-based hints",
    temperature: "Hot and cold feedback",
    reverse: "Inverted feedback",
    silent: "Minimal feedback",
    moving: "Moving target",
    deception: "One lie in feedback",
    timed: "Race against time",
    simon: "Remember the pattern",
    mastermind: "Color-coded clues",
    hangman: "Lives at stake",
    blackjack: "Don't go bust",
    minesweeper: "Avoid the danger zones",
    wheel: "Spin for hints",
  };

  let desc = twistDescriptions[twist] || "Mystery mode";
  
  if (modifiers.length > 0) {
    const modDesc = modifiers.slice(0, 2).join(" + ");
    desc += ` with ${modDesc}`;
  }
  
  return desc;
}

export function generateLevel(seed: number, baseId: number = 100): GeneratedLevel {
  const random = seededRandom(seed);
  
  const difficulty = Math.floor(random() * 5) + 1;
  
  const minRange = 20 + Math.floor(random() * 30) * difficulty;
  const maxRange = minRange + 50 + Math.floor(random() * 100) * difficulty;
  
  const twistIndex = Math.floor(random() * TWIST_POOL.length);
  const twist = TWIST_POOL[twistIndex];
  
  const numModifiers = Math.floor(random() * 3);
  const modifiers: string[] = [];
  const usedIndices = new Set<number>();
  
  for (let i = 0; i < numModifiers; i++) {
    let modIndex = Math.floor(random() * MODIFIER_POOL.length);
    while (usedIndices.has(modIndex)) {
      modIndex = (modIndex + 1) % MODIFIER_POOL.length;
    }
    usedIndices.add(modIndex);
    modifiers.push(MODIFIER_POOL[modIndex].name);
  }
  
  const baseAttempts = Math.ceil(Math.log2(maxRange - minRange + 1));
  const attemptModifier = Math.floor(random() * 5) - 2;
  const maxAttempts = twist === "timed" ? null : Math.max(5, baseAttempts + attemptModifier + difficulty);
  
  const timeLimit = twist === "timed" ? 20 + Math.floor(random() * 40) : null;
  
  return {
    id: baseId + seed,
    name: generateName(random),
    range: [minRange, maxRange] as [number, number],
    maxAttempts,
    timeLimit,
    twist,
    description: generateDescription(twist, modifiers),
    modifiers,
    isGenerated: true,
    seed,
  };
}

export function getDailyLevels(count: number = 3): GeneratedLevel[] {
  const today = new Date();
  const daysSinceEpoch = Math.floor(today.getTime() / (1000 * 60 * 60 * 24));
  
  const levels: GeneratedLevel[] = [];
  for (let i = 0; i < count; i++) {
    const seed = daysSinceEpoch * 100 + i;
    levels.push(generateLevel(seed, 200 + i));
  }
  
  return levels;
}

export function getInfiniteLevel(index: number): GeneratedLevel {
  return generateLevel(index * 17 + 42, 500 + index);
}

export const CLASSIC_GAME_LEVELS: GeneratedLevel[] = [
  {
    id: 11,
    name: "Simon Says",
    range: [1, 100],
    maxAttempts: 8,
    timeLimit: null,
    twist: "simon",
    description: "Repeat the pattern to unlock hints",
    modifiers: [],
    isGenerated: false,
    seed: 0,
  },
  {
    id: 12,
    name: "Mastermind",
    range: [1, 100],
    maxAttempts: 10,
    timeLimit: null,
    twist: "mastermind",
    description: "Colored pegs show how close you are",
    modifiers: [],
    isGenerated: false,
    seed: 0,
  },
  {
    id: 13,
    name: "Hangman",
    range: [1, 150],
    maxAttempts: 6,
    timeLimit: null,
    twist: "hangman",
    description: "6 wrong guesses and you lose",
    modifiers: [],
    isGenerated: false,
    seed: 0,
  },
  {
    id: 14,
    name: "Blackjack",
    range: [1, 100],
    maxAttempts: null,
    timeLimit: null,
    twist: "blackjack",
    description: "Guess too high and you bust",
    modifiers: [],
    isGenerated: false,
    seed: 0,
  },
  {
    id: 15,
    name: "Minesweeper",
    range: [1, 100],
    maxAttempts: 12,
    timeLimit: null,
    twist: "minesweeper",
    description: "Avoid the hidden mines",
    modifiers: [],
    isGenerated: false,
    seed: 0,
  },
  {
    id: 16,
    name: "Wheel of Fortune",
    range: [1, 200],
    maxAttempts: 10,
    timeLimit: null,
    twist: "wheel",
    description: "Spin the wheel for bonus hints",
    modifiers: [],
    isGenerated: false,
    seed: 0,
  },
];
