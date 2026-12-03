import { describe, expect, it } from "vitest";
import { applyResult, parseProgress } from "./progress";
import type { QuestResult } from "./result";

const result = (over: Partial<QuestResult> = {}): QuestResult => ({
  questId: "cancel",
  cleared: true,
  durationMs: 60_000,
  trapCount: 3,
  patterns: [],
  ...over,
});

describe("progress", () => {
  it("クリアすると記録され、未クリアでは変わらない", () => {
    expect(applyResult({}, result())).toEqual({ cancel: { bestMs: 60_000, bestTraps: 3 } });
    expect(applyResult({}, result({ cleared: false }))).toEqual({});
  });

  it("時間と引っかかり回数は、それぞれ良い方を残す", () => {
    const first = applyResult({}, result());
    const second = applyResult(first, result({ durationMs: 90_000, trapCount: 1 }));
    expect(second.cancel).toEqual({ bestMs: 60_000, bestTraps: 1 });
  });

  it("壊れた保存内容は空として扱う", () => {
    expect(parseProgress(null)).toEqual({});
    expect(parseProgress("not json")).toEqual({});
    expect(parseProgress("[]")).toEqual({});
    expect(parseProgress(JSON.stringify({ cancel: { bestMs: "x", bestTraps: 1 } }))).toEqual({});
  });

  it("保存した内容を読み戻せる", () => {
    const saved = applyResult({}, result());
    expect(parseProgress(JSON.stringify(saved))).toEqual(saved);
  });
});
