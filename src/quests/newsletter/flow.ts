import type { QuestFlow } from "@/lib/quests";

/** 「メルマガに登録せずに会員登録しろ」の画面と、各画面で出会うパターン（docs/patterns.md の番号） */
export const newsletterFlow = {
  start: "welcome",
  screens: {
    welcome: [9],
    consent: [5, 8],
    shame: [7, 20],
    profile: [24],
    review: [5, 8, 24],
  },
} as const satisfies QuestFlow;

export type NewsletterScreen = keyof typeof newsletterFlow.screens;
