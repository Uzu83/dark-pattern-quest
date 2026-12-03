import { describe, expect, it } from "vitest";
import { messages } from "@/i18n";
import { PATTERN_IDS, PATTERNS } from "./patterns";
import { QUESTS, isReady } from "./quests";
import { cancelFlow } from "@/quests/cancel/flow";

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

  it("実装済みは「退会せよ」だけで、ほかは準備中", () => {
    expect(QUESTS.filter(isReady).map((q) => q.id)).toEqual(["cancel"]);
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
