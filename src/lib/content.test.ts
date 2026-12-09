import { describe, expect, it } from "vitest";
import { messages } from "@/i18n";
import { PATTERN_IDS, PATTERNS } from "./patterns";
import { QUESTS, isReady } from "./quests";
import { cancelFlow } from "@/quests/cancel/flow";
import { cookieFlow } from "@/quests/cookie/flow";
import { newsletterFlow } from "@/quests/newsletter/flow";
import { shoppingFlow } from "@/quests/shopping/flow";
import { trialFlow } from "@/quests/trial/flow";

describe("content", () => {
  it("すべてのパターンに日英の名前と見抜き方がある", () => {
    for (const id of PATTERN_IDS) {
      expect(PATTERNS[id].name.ja).not.toBe("");
      expect(PATTERNS[id].name.en).not.toBe("");
      expect(messages.patterns[id].tip).not.toBe("");
    }
  });

  it("必須 3 つと追加 2 つが並び、全クエストに文言がある", () => {
    expect(QUESTS.filter((q) => q.required).map((q) => q.id)).toEqual(["cancel", "shopping", "newsletter"]);
    expect(QUESTS.filter((q) => !q.required).map((q) => q.id)).toEqual(["cookie", "trial"]);
    for (const q of QUESTS) {
      const m = messages.quests[q.id];
      expect(m.title && m.service && m.summary && m.goal).toBeTruthy();
    }
  });

  it("必須の 3 つと追加の 2 つが、すべて実装済み", () => {
    expect(QUESTS.filter(isReady).map((q) => q.id)).toEqual(["cancel", "shopping", "newsletter", "cookie", "trial"]);
  });

  it("メルマガクエストは目安のパターンに出会える（29 は外した同意が戻ったときに加わる）", () => {
    const used = new Set(Object.values(newsletterFlow.screens).flat());
    for (const id of [5, 7, 8, 9, 20, 24]) expect(used.has(id as never)).toBe(true);
    expect(Object.keys(newsletterFlow.screens).length).toBeLessThanOrEqual(8);
  });

  it("Cookie クエストは目安のパターンに出会える", () => {
    const used = new Set(Object.values(cookieFlow.screens).flat());
    for (const id of [5, 8, 9, 19, 21, 28]) expect(used.has(id as never)).toBe(true);
    expect(Object.keys(cookieFlow.screens).length).toBeLessThanOrEqual(8);
  });

  it("トライアルクエストは目安のパターンに出会え、「退会せよ」より画面が短い", () => {
    const used = new Set(Object.values(trialFlow.screens).flat());
    for (const id of [3, 7, 11, 17, 39]) expect(used.has(id as never)).toBe(true);
    expect(Object.keys(trialFlow.screens).length).toBeLessThan(Object.keys(cancelFlow.screens).length);
  });

  it("画面表のパターンはすべて一覧にあり、explicit は画面表の中にある", () => {
    for (const q of QUESTS.filter(isReady)) {
      const used = new Set(Object.values(q.flow.screens).flat());
      for (const id of used) expect(PATTERN_IDS).toContain(id);
      for (const id of q.flow.explicit ?? []) expect(used.has(id)).toBe(true);
    }
  });

  it("買い物クエストは目安のパターンに出会える（29 は外した保証が戻ったときに加わる）", () => {
    const used = new Set(Object.values(shoppingFlow.screens).flat());
    for (const id of [1, 2, 5, 6, 10, 12, 13, 14, 32, 33, 34]) expect(used.has(id as never)).toBe(true);
    expect(Object.keys(shoppingFlow.screens).length).toBeLessThanOrEqual(8);
  });

  it("「退会せよ」は 8 画面以内で、目安のパターンをすべて使い、31 は使わない", () => {
    const screens = Object.keys(cancelFlow.screens);
    expect(screens.length).toBeLessThanOrEqual(8);
    expect(screens).toContain(cancelFlow.start);
    const used = new Set(Object.values(cancelFlow.screens).flat());
    for (const id of [6, 7, 8, 9, 10, 17, 18, 19, 20, 38]) expect(used.has(id as never)).toBe(true);
    expect(used.has(31 as never)).toBe(false);
  });

  it("時間の表記", () => {
    expect(messages.duration(45_000)).toBe("45秒");
    expect(messages.duration(83_400)).toBe("1分23秒");
  });
});
