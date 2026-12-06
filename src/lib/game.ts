import roundData from "@/data/chronomapRounds.json";

export type ChronomapRound = {
  id: string;
  year: number;
  toleranceYears: number;
  regionFocus: {
    bbox: [number, number, number, number];
    center: [number, number];
  };
  prompt: string;
  historicalContext: string;
  eraTag: string;
  mapFile: string;
};

export type DailyStats = {
  streak: number;
  bestScore: number;
  lastCompleted: string | null;
  completedToday: string | null;
};

export const rounds = roundData as ChronomapRound[];
export const DAILY_STATS_KEY = "chronomap_daily_stats";
const DAILY_ERA_IDS = [
  ["congress-of-berlin", "vienna-settlement", "german-unification"],
  ["colonial-africa", "imperial-turn-century", "great-war-eve"],
  ["peace-settlement", "interwar-world", "munich-crisis"],
  ["postwar-partition", "decolonization-wave", "post-soviet-borders"],
  ["millennium-map", "african-union-era", "eurozone-frontiers"],
];

export const EMPTY_STATS: DailyStats = {
  streak: 0,
  bestScore: 0,
  lastCompleted: null,
  completedToday: null,
};

function hashSeed(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function utcDateKey(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function getDailyRounds(day: string): ChronomapRound[] {
  return DAILY_ERA_IDS.map((eraIds, eraIndex) => {
    const offset = hashSeed(`${day}:${eraIndex}`) % eraIds.length;
    const id = eraIds[offset];
    return rounds.find((round) => round.id === id)!;
  });
}

export function getRandomRound(excludingId?: string): ChronomapRound {
  const available = rounds.filter((round) => round.id !== excludingId);
  return available[Math.floor(Math.random() * available.length)];
}

export function scoreGuess(guess: number, answer: number, cluePenalty = 0): number {
  return Math.max(0, 1000 - Math.abs(guess - answer) * 25 - cluePenalty);
}

export function readDailyStats(): DailyStats {
  try {
    const saved = localStorage.getItem(DAILY_STATS_KEY);
    if (!saved) return EMPTY_STATS;
    return { ...EMPTY_STATS, ...JSON.parse(saved) } as DailyStats;
  } catch {
    return EMPTY_STATS;
  }
}

export function saveDailyResult(score: number, day: string): DailyStats {
  const previous = readDailyStats();
  const yesterday = new Date(`${day}T00:00:00.000Z`);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  const wasYesterday = previous.lastCompleted === utcDateKey(yesterday);
  const streak = previous.lastCompleted === day
    ? previous.streak
    : wasYesterday
      ? previous.streak + 1
      : 1;
  const next: DailyStats = {
    streak,
    bestScore: Math.max(previous.bestScore, score),
    lastCompleted: day,
    completedToday: day,
  };
  try {
    localStorage.setItem(DAILY_STATS_KEY, JSON.stringify(next));
  } catch {
    return next;
  }
  return next;
}
