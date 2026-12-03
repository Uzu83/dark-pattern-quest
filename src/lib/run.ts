import type { PatternId } from "./patterns";
import type { QuestId } from "./quests";

export type Hit = { patternId: PatternId; screen: string; at: number };

/** 1 回の挑戦の状態。クエストの画面側は goTo / addHit だけ使う */
export type Run = {
  questId: QuestId;
  startedAt: number;
  screen: string;
  visited: string[];
  hits: Hit[];
};

export function startRun(questId: QuestId, start: string, now: number): Run {
  return { questId, startedAt: now, screen: start, visited: [start], hits: [] };
}

export function goTo(run: Run, screen: string): Run {
  return {
    ...run,
    screen,
    visited: run.visited.includes(screen) ? run.visited : [...run.visited, screen],
  };
}

/** 引っかかりを 1 回数える */
export function addHit(run: Run, patternId: PatternId, now: number): Run {
  return { ...run, hits: [...run.hits, { patternId, screen: run.screen, at: now }] };
}
