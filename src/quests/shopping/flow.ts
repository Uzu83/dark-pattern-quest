import type { QuestFlow } from "@/lib/quests";

/** 「リストのものだけ買い物をしろ」の画面と、各画面で出会うパターン（docs/patterns.md の番号） */
export const shoppingFlow = {
  start: "shop",
  screens: {
    shop: [13, 32, 14, 12],
    cart: [1],
    offer: [6, 10],
    checkout: [5, 2, 34],
    confirm: [33],
  },
  // 見抜いたかどうかを判定する操作がないパターン。引っかかることもないので「出会っただけ」にする
  explicit: [10, 13, 33],
} as const satisfies QuestFlow;

export type ShoppingScreen = keyof typeof shoppingFlow.screens;
