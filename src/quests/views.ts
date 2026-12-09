import type { ComponentType } from "react";
import type { PatternId } from "@/lib/patterns";
import type { QuestId } from "@/lib/quests";
import type { FinishOptions } from "@/lib/result";
import { CancelQuest } from "./cancel/CancelQuest";
import { CookieQuest } from "./cookie/CookieQuest";
import { NewsletterQuest } from "./newsletter/NewsletterQuest";
import { ShoppingQuest } from "./shopping/ShoppingQuest";
import { TrialQuest } from "./trial/TrialQuest";

/** クエストの画面コンポーネントが受け取るもの（QuestPlayer が渡す） */
export type QuestViewProps = {
  /** いま表示する画面（flow.screens のキー） */
  screen: string;
  goTo: (screen: string) => void;
  /** 引っかかりを 1 回数える */
  hit: (patternId: PatternId) => void;
  /** 見抜いた行動をとったことを記録する（QuestFlow.explicit のパターン用） */
  spot: (patternId: PatternId) => void;
  /** クエストを終える。cleared=true でクリア。終了の操作での引っかかりや、余分だった中身は options で渡す */
  finish: (cleared: boolean, options?: FinishOptions) => void;
  /**
   * 「あきらめて結果を見る」で結果に出す内容（例: 受けてしまった引き止め）を、画面側から登録する。
   * 登録しなければ、あきらめた結果はこれまでどおり。
   */
  reportGiveUp?: (options: FinishOptions | undefined) => void;
};

/** 実装済みクエストの画面。新しいクエストは flow.ts と views を足して、ここへ登録する */
export const QUEST_VIEWS: Partial<Record<QuestId, ComponentType<QuestViewProps>>> = {
  cancel: CancelQuest,
  shopping: ShoppingQuest,
  newsletter: NewsletterQuest,
  cookie: CookieQuest,
  trial: TrialQuest,
};
