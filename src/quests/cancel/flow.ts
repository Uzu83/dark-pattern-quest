import type { QuestFlow } from "@/lib/quests";

/** 「退会せよ」の画面と、各画面で出会うパターン（docs/patterns.md の番号） */
export const cancelFlow = {
  start: "home",
  screens: {
    home: [6],
    settings: [38],
    help: [17, 18],
    contract: [9, 6],
    survey: [19],
    offer: [10, 6, 9, 7],
    last: [7, 20],
    confirm: [8],
  },
  // アンケートは任意。答えても答えなくても引っかかりではない。省略リンクを使ったときだけ「見抜いた」
  explicit: [19],
} as const satisfies QuestFlow;

export type CancelScreen = keyof typeof cancelFlow.screens;
