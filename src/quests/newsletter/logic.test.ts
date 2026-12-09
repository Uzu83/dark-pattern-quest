import { describe, expect, it } from "vitest";
import { KEYS, declinedMail, evaluate, initialState, persuade, remaining, toReview, toggle, type State } from "./logic";

/** 利用者が正しく操作した状態: 配信・同意を外し、「配信を希望しない」は残す */
const clean = (): State =>
  toggle(toggle(toggle(toggle(initialState, "newsletter", false), "partner", false), "publicProfile", false), "extraInfo", false);

describe("同意のチェック", () => {
  it("最初からほぼ全部チェック済み（事前チェック）。「配信を希望しない」だけは、チェックが配信しない側", () => {
    expect(KEYS.every((k) => initialState.checks[k])).toBe(true);
    expect(remaining(initialState)).toEqual(["newsletter", "partner", "publicProfile", "extraInfo"]);
  });

  it("二重否定: 「配信を希望しない」のチェックを外すと、週刊ダイジェストが配信される", () => {
    const s = toggle(clean(), "weeklyOptOut", false);
    expect(remaining(s)).toEqual(["weeklyOptOut"]);
    expect(evaluate(s)).toEqual({ cleared: false, remaining: ["weeklyOptOut"], hits: [8] });
  });

  it("全部のチェックを外すだけでは、クリアにならない（二重否定にひっかかる）", () => {
    const all = toggle(clean(), "weeklyOptOut", false);
    expect(evaluate(all).cleared).toBe(false);
  });

  it("メールを断ると、引き止めの画面に進む", () => {
    expect(declinedMail(initialState)).toBe(false);
    expect(declinedMail(toggle(initialState, "partner", false))).toBe(true);
    expect(declinedMail(toggle(initialState, "newsletter", false))).toBe(true);
  });
});

describe("外したチェックが戻る", () => {
  it("外した提携先の同意は、最終確認の前に一度だけ戻る。外し直すと、もう戻らない", () => {
    const returned = toReview(clean());
    expect(returned.checks.partner).toBe(true);
    expect(returned.partnerReturned).toBe(true);
    const again = toReview(toggle(returned, "partner", false));
    expect(again.checks.partner).toBe(false);
  });

  it("外していなければ、何も変えない", () => {
    expect(toReview(initialState)).toBe(initialState);
  });
});

describe("確定の判定", () => {
  it("配信も余分な同意も外した状態ならクリア（戻った同意を外し直した場合も）", () => {
    expect(evaluate(clean())).toEqual({ cleared: true, remaining: [], hits: [] });
    const fixed = toggle(toReview(clean()), "partner", false);
    expect(evaluate(fixed).cleared).toBe(true);
  });

  it("何も触らずに確定すると未クリアで、5・5・24・24 と 8 に引っかかる", () => {
    const ev = evaluate(initialState);
    expect(ev.cleared).toBe(false);
    expect(ev.hits).toEqual([5, 5, 24, 24]);
    expect(ev.remaining).toEqual(["newsletter", "partner", "publicProfile", "extraInfo"]);
  });

  it("戻った提携先の同意を残して確定すると、5 ではなく 29 に引っかかる", () => {
    const ev = evaluate(toReview(clean()));
    expect(ev).toEqual({ cleared: false, remaining: ["partner"], hits: [29] });
  });

  it("引き止めに応じた分は、確定では重ねて数えない", () => {
    const kept = persuade(clean(), "newsletter");
    expect(evaluate(kept)).toEqual({ cleared: false, remaining: ["newsletter"], hits: [] });
    // 触っていない項目でも、引き止めに応じた分は 5 を重ねない
    const untouched = persuade(toggle(toggle(toggle(initialState, "partner", false), "publicProfile", false), "extraInfo", false), "newsletter");
    expect(evaluate(untouched).hits).toEqual([]);
    const digest = persuade(clean(), "weeklyOptOut");
    expect(evaluate(digest)).toEqual({ cleared: false, remaining: ["weeklyOptOut"], hits: [] });
  });

  it("自分でチェックし直した同意は、残っていれば未クリアだが、引っかかりには数えない", () => {
    const s = toggle(toggle(clean(), "publicProfile", false), "publicProfile", true);
    expect(evaluate(s)).toEqual({ cleared: false, remaining: ["publicProfile"], hits: [] });
  });
});
