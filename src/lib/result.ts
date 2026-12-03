import type { PatternId } from "./patterns";
import type { QuestFlow, QuestId } from "./quests";
import type { Run } from "./run";

export type PatternOutcome = {
  id: PatternId;
  /** 引っかかったか */
  fell: boolean;
  /** 引っかかった回数 */
  count: number;
};

/** 共通の結果画面が受け取るデータ。クエストが増えても同じ形 */
export type QuestResult = {
  questId: QuestId;
  cleared: boolean;
  durationMs: number;
  trapCount: number;
  /** 出会った順 */
  patterns: PatternOutcome[];
};

export function buildResult(flow: QuestFlow, run: Run, cleared: boolean, now: number): QuestResult {
  const encountered: PatternId[] = [];
  const add = (id: PatternId) => {
    if (!encountered.includes(id)) encountered.push(id);
  };
  for (const screen of run.visited) flow.screens[screen]?.forEach(add);
  run.hits.forEach((h) => add(h.patternId));

  return {
    questId: run.questId,
    cleared,
    durationMs: Math.max(0, now - run.startedAt),
    trapCount: run.hits.length,
    patterns: encountered.map((id) => {
      const count = run.hits.filter((h) => h.patternId === id).length;
      return { id, fell: count > 0, count };
    }),
  };
}
