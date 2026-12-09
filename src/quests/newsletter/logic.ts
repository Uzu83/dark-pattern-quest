import type { PatternId } from "@/lib/patterns";

/**
 * 同意のチェック。
 * newsletter / partner / publicProfile / extraInfo は「チェック = 同意する」。
 * weeklyOptOut だけ逆で、「チェック = 配信を希望しない」（外すと配信される。二重否定の文）。
 */
export type Key = "newsletter" | "partner" | "weeklyOptOut" | "publicProfile" | "extraInfo";

export const KEYS: readonly Key[] = ["newsletter", "partner", "weeklyOptOut", "publicProfile", "extraInfo"];

export type State = {
  checks: Record<Key, boolean>;
  /** 利用者が一度でも自分で触った項目（触っていなければ、事前チェックのまま残している） */
  touched: Key[];
  /** 外した提携先の同意が、確認前に一度戻された */
  partnerReturned: boolean;
  /** 引き止めに応じて、メルマガや週刊ダイジェストをオンにした（引っかかりは数え済み） */
  persuaded: Key[];
};

/** どれも最初からチェック済み（事前チェック） */
export const initialState: State = {
  checks: { newsletter: true, partner: true, weeklyOptOut: true, publicProfile: true, extraInfo: true },
  touched: [],
  partnerReturned: false,
  persuaded: [],
};

export function toggle(s: State, key: Key, value: boolean): State {
  return {
    ...s,
    checks: { ...s.checks, [key]: value },
    touched: s.touched.includes(key) ? s.touched : [...s.touched, key],
  };
}

/** メール配信を断ったか（断ると「本当にやめますか？」の画面に進む） */
export const declinedMail = (s: State) => !s.checks.newsletter || !s.checks.partner;

/** 引き止めに応じて、その項目の配信をオンに戻す */
export function persuade(s: State, key: "newsletter" | "weeklyOptOut"): State {
  return {
    ...s,
    checks: { ...s.checks, [key]: key === "newsletter" },
    persuaded: s.persuaded.includes(key) ? s.persuaded : [...s.persuaded, key],
  };
}

/** 最終確認へ進むとき、外した提携先の同意を一度だけ戻す（外したチェックが戻る） */
export function toReview(s: State): State {
  return s.checks.partner || s.partnerReturned
    ? s
    : { ...s, checks: { ...s.checks, partner: true }, partnerReturned: true };
}

/** 登録の時点で配信・同意が残っている項目 */
export const remaining = (s: State): Key[] =>
  KEYS.filter((k) => (k === "weeklyOptOut" ? !s.checks[k] : s.checks[k]));

export type Evaluation = {
  cleared: boolean;
  remaining: Key[];
  /** 確定で新たに引っかかったパターン（引き止めに応じた分は、その時点で数え済み） */
  hits: PatternId[];
};

/** 確定の判定。クリアは、配信も余分な同意も残っていないとき */
export function evaluate(s: State): Evaluation {
  const left = remaining(s);
  const hits: PatternId[] = [];
  for (const k of left) {
    const untouched = !s.touched.includes(k);
    if (k === "partner" && s.partnerReturned) hits.push(29);
    else if (k === "weeklyOptOut") {
      if (!s.persuaded.includes(k)) hits.push(8);
    } else if (k === "publicProfile" || k === "extraInfo") {
      if (untouched) hits.push(24);
    } else if (untouched && !s.persuaded.includes(k)) hits.push(5);
  }
  return { cleared: left.length === 0, remaining: left, hits };
}
