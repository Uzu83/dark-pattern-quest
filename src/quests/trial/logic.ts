import type { PatternId } from "@/lib/patterns";

/**
 * 最終確認の状態。
 * migrate は「終了後は有料の「おかえりプラン」へ自動で移行する」のチェック（最初からチェック済み）。
 */
export type State = {
  migrate: boolean;
  /** 利用者が自分でチェックを触った（触っていなければ、事前チェックのまま残している） */
  touched: boolean;
};

export const initialState: State = { migrate: true, touched: false };

export function toggleMigrate(value: boolean): State {
  return { migrate: value, touched: true };
}

export type Evaluation = {
  cleared: boolean;
  /** 終了の操作で引っかかったパターン */
  hits: PatternId[];
};

/** 終了の判定。クリアは、有料への自動移行が残っていないとき */
export function evaluate(s: State): Evaluation {
  return { cleared: !s.migrate, hits: s.migrate && !s.touched ? [39] : [] };
}
