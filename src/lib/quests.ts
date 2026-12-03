import type { PatternId } from "./patterns";
import { cancelFlow } from "@/quests/cancel/flow";

export type QuestId = "cancel" | "shopping" | "newsletter" | "cookie" | "trial";

/**
 * クエストの進行定義。screens は「その画面で出会うパターン」。
 * 結果画面の「出会ったパターン」は、通った画面からこの表で決まる。
 */
export type QuestFlow = {
  start: string;
  screens: Record<string, readonly PatternId[]>;
};

export type QuestDef = {
  id: QuestId;
  /** 必須クエストか（false は追加クエスト）。docs/patterns.md の対応に合わせる */
  required: boolean;
  /** 実装済みなら進行定義がある。無ければ「準備中」 */
  flow?: QuestFlow;
};

/** ホームの表示順。新しいクエストは flow を足すだけで「準備中」から外れる */
export const QUESTS: readonly QuestDef[] = [
  { id: "cancel", required: true, flow: cancelFlow },
  { id: "shopping", required: true },
  { id: "newsletter", required: true },
  { id: "cookie", required: false },
  { id: "trial", required: false },
];

export function getQuest(id: string): QuestDef | undefined {
  return QUESTS.find((q) => q.id === id);
}

export function isReady(quest: QuestDef): quest is QuestDef & { flow: QuestFlow } {
  return quest.flow !== undefined;
}
