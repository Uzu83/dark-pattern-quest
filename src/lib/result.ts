import type { PatternId } from "./patterns";
import type { QuestFlow, QuestId } from "./quests";
import { addHit, type Run } from "./run";

export type PatternOutcome = {
  id: PatternId;
  /** fell: 引っかかった / passed: 見抜いた / seen: 出会っただけ（判定なし） */
  status: "fell" | "passed" | "seen";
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
  /** 会計などで「余分だった・足りなかった」中身（表示用の文）。無ければ省略 */
  leftovers?: string[];
};

/** 終了時にまとめて渡す追加情報（直前の操作は run にまだ反映されていないため） */
export type FinishOptions = {
  /** 終了の操作で引っかかったパターン */
  hits?: PatternId[];
  /** 画面表にはないが、この挑戦で出会ったパターン */
  seen?: PatternId[];
  leftovers?: string[];
};

export function buildResult(
  flow: QuestFlow,
  run: Run,
  cleared: boolean,
  now: number,
  options: FinishOptions = {},
): QuestResult {
  const final = (options.hits ?? []).reduce((r, id) => addHit(r, id, now), run);
  const encountered: PatternId[] = [];
  const add = (id: PatternId) => {
    if (!encountered.includes(id)) encountered.push(id);
  };
  for (const screen of final.visited) flow.screens[screen]?.forEach(add);
  options.seen?.forEach(add);
  final.hits.forEach((h) => add(h.patternId));

  const result: QuestResult = {
    questId: final.questId,
    cleared,
    durationMs: Math.max(0, now - final.startedAt),
    trapCount: final.hits.length,
    patterns: encountered.map((id) => {
      const count = final.hits.filter((h) => h.patternId === id).length;
      const needsSpot = flow.explicit?.includes(id) ?? false;
      const status = count > 0 ? "fell" : needsSpot && !final.spotted.includes(id) ? "seen" : "passed";
      return { id, status, count };
    }),
  };
  if (options.leftovers?.length) result.leftovers = options.leftovers;
  return result;
}
