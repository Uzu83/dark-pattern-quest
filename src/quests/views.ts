import type { ComponentType } from "react";
import type { PatternId } from "@/lib/patterns";
import type { QuestId } from "@/lib/quests";
import { CancelQuest } from "./cancel/CancelQuest";

/** クエストの画面コンポーネントが受け取るもの（QuestPlayer が渡す） */
export type QuestViewProps = {
  /** いま表示する画面（flow.screens のキー） */
  screen: string;
  goTo: (screen: string) => void;
  /** 引っかかりを 1 回数える */
  hit: (patternId: PatternId) => void;
  /** クエストを終える。cleared=true でクリア */
  finish: (cleared: boolean) => void;
};

/** 実装済みクエストの画面。新しいクエストは flow.ts と views を足して、ここへ登録する */
export const QUEST_VIEWS: Partial<Record<QuestId, ComponentType<QuestViewProps>>> = {
  cancel: CancelQuest,
};
