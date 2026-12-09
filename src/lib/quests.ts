import type { PatternId } from "./patterns";
import { cancelFlow } from "@/quests/cancel/flow";
import { cookieFlow } from "@/quests/cookie/flow";
import { newsletterFlow } from "@/quests/newsletter/flow";
import { shoppingFlow } from "@/quests/shopping/flow";
import { trialFlow } from "@/quests/trial/flow";

export type QuestId = "cancel" | "shopping" | "newsletter" | "cookie" | "trial";

/**
 * クエストの進行定義。screens は「その画面で出会うパターン」。
 * 結果画面の「出会ったパターン」は、通った画面からこの表で決まる。
 */
export type QuestFlow = {
  start: string;
  screens: Record<string, readonly PatternId[]>;
  /**
   * 「引っかからなかった」だけでは見抜いたと言えないパターン（任意の操作など）。
   * 見抜いた行動（spot）があれば「見抜いた」、引っかかれば「引っかかった」、
   * どちらでもなければ「出会っただけ」にする。
   */
  explicit?: readonly PatternId[];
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
  { id: "shopping", required: true, flow: shoppingFlow },
  { id: "newsletter", required: true, flow: newsletterFlow },
  { id: "cookie", required: false, flow: cookieFlow },
  { id: "trial", required: false, flow: trialFlow },
];

export function getQuest(id: string): QuestDef | undefined {
  return QUESTS.find((q) => q.id === id);
}

export function isReady(quest: QuestDef): quest is QuestDef & { flow: QuestFlow } {
  return quest.flow !== undefined;
}
