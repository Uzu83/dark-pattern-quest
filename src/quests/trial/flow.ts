import type { QuestFlow } from "@/lib/quests";

/** 「無料トライアルを自動更新なしで終えよ」の画面と、各画面で出会うパターン（docs/patterns.md の番号） */
export const trialFlow = {
  start: "home",
  screens: {
    home: [3, 11],
    plan: [39, 17, 9],
    retain: [7],
    confirm: [39],
  },
} as const satisfies QuestFlow;

export type TrialScreen = keyof typeof trialFlow.screens;
