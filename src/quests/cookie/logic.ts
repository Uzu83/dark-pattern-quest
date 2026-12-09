import type { PatternId } from "@/lib/patterns";

/**
 * Cookie の許可。どれも「チェック = 許可する」。
 * ads は文が「停止しない」の二重否定で、チェックを残すと許可のまま。
 */
export type Key = "analytics" | "ads" | "social" | "personalize" | "adMeasure" | "improve";

export const KEYS: readonly Key[] = ["analytics", "ads", "social", "personalize", "adMeasure", "improve"];

export type State = {
  checks: Record<Key, boolean>;
  /** 利用者が一度でも自分で触った項目（触っていなければ、事前チェックのまま残している） */
  touched: Key[];
  /** 「すべて許可」を押した（引っかかりは押した時点で数え済み。重ねて数えない） */
  allowedAll: boolean;
};

/** どれも最初から許可（事前チェック） */
export const initialState: State = {
  checks: { analytics: true, ads: true, social: true, personalize: true, adMeasure: true, improve: true },
  touched: [],
  allowedAll: false,
};

export function toggle(s: State, key: Key, value: boolean): State {
  return {
    ...s,
    checks: { ...s.checks, [key]: value },
    touched: s.touched.includes(key) ? s.touched : [...s.touched, key],
  };
}

/** 目立つ「すべて許可」。全部を許可に戻す */
export function allowAll(s: State): State {
  return { ...s, checks: { ...initialState.checks }, allowedAll: true };
}

/** 許可が残っている項目 */
export const remaining = (s: State): Key[] => KEYS.filter((k) => s.checks[k]);

/** 提携先ごとの設定（二層目）に出す項目 */
export const PARTNER_KEYS: readonly Key[] = ["adMeasure", "improve"];

export type Evaluation = {
  cleared: boolean;
  remaining: Key[];
  /** 確定で新たに引っかかったパターン（「すべて許可」を押した分は、その時点で数え済み） */
  hits: PatternId[];
};

/** 確定の判定。クリアは、許可が 1 つも残っていないとき */
export function evaluate(s: State): Evaluation {
  const left = remaining(s);
  const hits: PatternId[] = [];
  if (!s.allowedAll) {
    for (const k of left) {
      if (k === "ads") hits.push(8);
      else if (!s.touched.includes(k)) hits.push(5);
    }
  }
  return { cleared: left.length === 0, remaining: left, hits };
}
