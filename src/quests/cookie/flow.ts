import type { QuestFlow } from "@/lib/quests";

/**
 * 「Cookie 同意で全部拒否せよ」の画面と、各画面で出会うパターン（docs/patterns.md の番号）。
 * 21 は、拒否すると読めないと見せかける画面で、拒否したまま進んだときだけ「見抜いた」にする。
 */
export const cookieFlow = {
  start: "banner",
  screens: {
    banner: [28, 9, 21],
    settings: [5, 8, 9],
    partners: [5, 19],
    wall: [21],
    article: [],
  },
  explicit: [21],
} as const satisfies QuestFlow;

export type CookieScreen = keyof typeof cookieFlow.screens;
