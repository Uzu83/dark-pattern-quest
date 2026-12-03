import { useMemo, useSyncExternalStore } from "react";
import type { QuestResult } from "./result";
import type { QuestId } from "./quests";

/** クリア済みクエストのベスト記録。あれば「クリア済み」 */
export type QuestProgress = { bestMs: number; bestTraps: number };
export type Progress = Partial<Record<QuestId, QuestProgress>>;

export const STORAGE_KEY = "dpq:progress:v1";

const isCount = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0;

/** 保存文字列を読む。壊れていたら空にする */
export function parseProgress(raw: string | null): Progress {
  if (!raw) return {};
  try {
    const data: unknown = JSON.parse(raw);
    if (typeof data !== "object" || data === null) return {};
    const out: Progress = {};
    for (const [id, v] of Object.entries(data)) {
      const p = v as Partial<QuestProgress> | null;
      if (p && isCount(p.bestMs) && isCount(p.bestTraps)) {
        out[id as QuestId] = { bestMs: p.bestMs, bestTraps: p.bestTraps };
      }
    }
    return out;
  } catch {
    return {};
  }
}

/** クリア結果を記録に反映する。未クリアは何も変えない。時間と引っかかりは別々にベストを持つ */
export function applyResult(progress: Progress, result: QuestResult): Progress {
  if (!result.cleared) return progress;
  const prev = progress[result.questId];
  return {
    ...progress,
    [result.questId]: {
      bestMs: prev ? Math.min(prev.bestMs, result.durationMs) : result.durationMs,
      bestTraps: prev ? Math.min(prev.bestTraps, result.trapCount) : result.trapCount,
    },
  };
}

const listeners = new Set<() => void>();

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

/** クリア結果をこのブラウザの localStorage にだけ保存する */
export function saveResult(result: QuestResult) {
  if (!result.cleared) return;
  try {
    const next = applyResult(parseProgress(readRaw()), result);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // 保存できない環境（プライベートモード等）では、記録せずに遊べるようにする
  }
  listeners.forEach((l) => l());
}

/** サーバー描画と最初の描画は空。保存内容は読み込み後に反映される */
export function useProgress(): Progress {
  const raw = useSyncExternalStore(subscribe, readRaw, () => null);
  return useMemo(() => parseProgress(raw), [raw]);
}
