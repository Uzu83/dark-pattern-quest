import { describe, expect, it } from "vitest";
import { QUESTS } from "./quests";
import type { QuestResult } from "./result";
import { shareUrl } from "./share";

const sample = (questId: QuestResult["questId"], cleared: boolean): QuestResult => ({
  questId,
  cleared,
  durationMs: 83_400,
  trapCount: 3,
  patterns: [],
});

describe("共有の URL", () => {
  it("X の投稿画面（intent URL）で、本文にクエスト名・結果・所要時間・引っかかった回数が入り、アプリの URL が付く", () => {
    const u = new URL(shareUrl(sample("cookie", false), "https://example.test/"));
    expect(`${u.origin}${u.pathname}`).toBe("https://x.com/intent/tweet");
    const text = u.searchParams.get("text")!;
    expect(text).toContain("Cookie 同意で全部拒否せよ");
    expect(text).toContain("未クリア");
    expect(text).toContain("1分23秒");
    expect(text).toContain("3回");
    expect(u.searchParams.get("url")).toBe("https://example.test/");
  });

  it("クリアと未クリアで文が変わる。5 クエストのどれでも作れる", () => {
    for (const q of QUESTS) {
      const clear = new URL(shareUrl(sample(q.id, true))).searchParams.get("text")!;
      const fail = new URL(shareUrl(sample(q.id, false))).searchParams.get("text")!;
      expect(clear).toContain("クリア！");
      expect(fail).toContain("未クリア");
    }
  });

  it("既定のアプリの URL は本番の URL", () => {
    expect(new URL(shareUrl(sample("trial", true))).searchParams.get("url")).toBe("https://dark-pattern-quest.vercel.app");
  });
});
