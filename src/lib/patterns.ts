/**
 * ダークパターンの一覧（docs/patterns.md の番号に対応）。
 * 使うクエストが増えたら、ここへ追記する。見抜き方の短い文は i18n 辞書側（messages.patterns）。
 */
export const PATTERNS = {
  6: { name: { ja: "圧力販売・アップセル", en: "Pressured Selling" } },
  7: { name: { ja: "確認羞恥", en: "Confirmshaming" } },
  8: { name: { ja: "ひっかけ文・二重否定", en: "Trick Wording" } },
  9: { name: { ja: "視覚的干渉", en: "Visual Interference" } },
  10: { name: { ja: "偽の緊急性・偽タイマー", en: "Fake Urgency" } },
  17: { name: { ja: "解約困難（ローチモーテル）", en: "Hard to Cancel (Roach Motel)" } },
  18: { name: { ja: "解約の汚泥・窓口がつながらない", en: "Cancellation Sludge" } },
  19: { name: { ja: "妨害・手続きの迷宮", en: "Obstruction" } },
  20: { name: { ja: "執拗な繰り返し", en: "Nagging" } },
  38: { name: { ja: "設定の迷宮", en: "Settings Labyrinth" } },
} as const;

export type PatternId = keyof typeof PATTERNS;

export const PATTERN_IDS = Object.keys(PATTERNS).map(Number) as PatternId[];
