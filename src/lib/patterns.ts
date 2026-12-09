/**
 * ダークパターンの一覧（docs/patterns.md の番号に対応）。
 * 使うクエストが増えたら、ここへ追記する。見抜き方の短い文は i18n 辞書側（messages.patterns）。
 */
export const PATTERNS = {
  1: { name: { ja: "カートへのこっそり追加", en: "Sneak into Basket" } },
  2: { name: { ja: "隠れコスト・ドリッププライシング", en: "Hidden Costs" } },
  3: { name: { ja: "隠れサブスクリプション・強制的継続", en: "Hidden Subscription" } },
  5: { name: { ja: "事前選択", en: "Preselection" } },
  6: { name: { ja: "圧力販売・アップセル", en: "Pressured Selling" } },
  7: { name: { ja: "確認羞恥", en: "Confirmshaming" } },
  8: { name: { ja: "ひっかけ文・二重否定", en: "Trick Wording" } },
  9: { name: { ja: "視覚的干渉", en: "Visual Interference" } },
  10: { name: { ja: "偽の緊急性・偽タイマー", en: "Fake Urgency" } },
  11: { name: { ja: "期限のない「期間限定」", en: "Limited-time Message" } },
  12: { name: { ja: "偽の希少性・在庫わずか", en: "Fake Scarcity" } },
  13: { name: { ja: "偽の高需要", en: "High-demand Message" } },
  14: { name: { ja: "偽の社会的証明・アクティビティ", en: "Fake Activity Messages" } },
  17: { name: { ja: "解約困難（ローチモーテル）", en: "Hard to Cancel (Roach Motel)" } },
  39: { name: { ja: "静かな自動更新", en: "Silent Auto-renewal" } },
  18: { name: { ja: "解約の汚泥・窓口がつながらない", en: "Cancellation Sludge" } },
  19: { name: { ja: "妨害・手続きの迷宮", en: "Obstruction" } },
  20: { name: { ja: "執拗な繰り返し", en: "Nagging" } },
  21: { name: { ja: "強制アクション・強制登録", en: "Forced Action" } },
  24: { name: { ja: "過剰な個人情報の取得", en: "Privacy Zuckering" } },
  28: { name: { ja: "Cookie 同意の非対称な導線", en: "Asymmetric Cookie Choices" } },
  29: { name: { ja: "外したチェックが戻る", en: "Opt-out Reset" } },
  32: { name: { ja: "不当な参照価格", en: "False Reference Pricing" } },
  33: { name: { ja: "最終確認画面での条件隠し", en: "Hidden Terms at Final Confirmation" } },
  34: { name: { ja: "保険・保証・付帯サービスの紛れ込み", en: "Sneaked Insurance & Add-ons" } },
  38: { name: { ja: "設定の迷宮", en: "Settings Labyrinth" } },
} as const;

export type PatternId = keyof typeof PATTERNS;

export const PATTERN_IDS = Object.keys(PATTERNS).map(Number) as PatternId[];
