import { describe, expect, it } from "vitest";
import { KEYS, allowAll, evaluate, initialState, remaining, toggle, type State } from "./logic";

/** すべて拒否した状態 */
const refused = (): State => KEYS.reduce((s, k) => toggle(s, k, false), initialState);

describe("Cookie の許可", () => {
  it("どれも最初から許可（事前チェック）で、残っている項目は全部", () => {
    expect(remaining(initialState)).toEqual([...KEYS]);
  });

  it("全部を外すとクリア", () => {
    expect(evaluate(refused())).toEqual({ cleared: true, remaining: [], hits: [] });
  });

  it("一部でも許可が残っていたら未クリア", () => {
    for (const k of KEYS) {
      const s = toggle(refused(), k, true);
      const ev = evaluate(s);
      expect(ev.cleared).toBe(false);
      expect(ev.remaining).toEqual([k]);
    }
  });
});

describe("確定の判定", () => {
  it("何も触らず確定すると、事前選択（5）と二重否定の文（8）に引っかかる", () => {
    const ev = evaluate(initialState);
    expect(ev.cleared).toBe(false);
    expect(ev.hits).toEqual([5, 8, 5, 5, 5, 5]);
  });

  it("詳細設定の事前チェックだけ残す（提携先ごとの設定を外し忘れる）と、未クリアで 5", () => {
    const s = toggle(toggle(toggle(toggle(initialState, "analytics", false), "ads", false), "social", false), "personalize", false);
    expect(evaluate(s)).toEqual({ cleared: false, remaining: ["adMeasure", "improve"], hits: [5, 5] });
  });

  it("二重否定の「停止しない」を残すと、触っても触らなくても 8。ほかは、自分でチェックし直した許可なら引っかかりに数えない", () => {
    expect(evaluate(toggle(refused(), "ads", true)).hits).toEqual([8]);
    expect(evaluate(toggle(refused(), "social", true)).hits).toEqual([]);
    const untouchedAds = toggle(toggle(toggle(toggle(toggle(initialState, "analytics", false), "social", false), "personalize", false), "adMeasure", false), "improve", false);
    expect(evaluate(untouchedAds)).toEqual({ cleared: false, remaining: ["ads"], hits: [8] });
  });

  it("「すべて許可」を押したあとは、残った許可を確定で重ねて数えない。拒否し直せばクリア", () => {
    const s = allowAll(refused());
    expect(s.allowedAll).toBe(true);
    expect(evaluate(s)).toEqual({ cleared: false, remaining: [...KEYS], hits: [] });
    expect(evaluate(KEYS.reduce((x, k) => toggle(x, k, false), s)).cleared).toBe(true);
  });
});
