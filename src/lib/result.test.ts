import { describe, expect, it } from "vitest";
import { buildResult } from "./result";
import { addHit, goTo, startRun } from "./run";
import type { QuestFlow } from "./quests";

const flow: QuestFlow = { start: "a", screens: { a: [6, 7], b: [7, 9], c: [38] } };

describe("buildResult", () => {
  it("通った画面のパターンを、出会った順・重複なしで返す", () => {
    let run = startRun("cancel", "a", 0);
    run = goTo(run, "b");
    const r = buildResult(flow, run, true, 5000);
    expect(r.patterns.map((p) => p.id)).toEqual([6, 7, 9]);
    expect(r.patterns.every((p) => !p.fell && p.count === 0)).toBe(true);
    expect(r).toMatchObject({ cleared: true, durationMs: 5000, trapCount: 0 });
  });

  it("通っていない画面のパターンは含めない", () => {
    const r = buildResult(flow, startRun("cancel", "a", 0), false, 1);
    expect(r.patterns.map((p) => p.id)).toEqual([6, 7]);
    expect(r.cleared).toBe(false);
  });

  it("引っかかりは回数とパターン別に数える", () => {
    let run = startRun("cancel", "a", 0);
    run = addHit(addHit(addHit(run, 6, 1), 7, 2), 6, 3);
    const r = buildResult(flow, run, true, 10);
    expect(r.trapCount).toBe(3);
    expect(r.patterns).toEqual([
      { id: 6, fell: true, count: 2 },
      { id: 7, fell: true, count: 1 },
    ]);
  });

  it("画面表にないパターンで引っかかっても、結果に含める", () => {
    const run = addHit(startRun("cancel", "a", 0), 20, 1);
    expect(buildResult(flow, run, true, 2).patterns.at(-1)).toEqual({ id: 20, fell: true, count: 1 });
  });

  it("所要時間は負にならない", () => {
    expect(buildResult(flow, startRun("cancel", "a", 100), true, 50).durationMs).toBe(0);
  });
});
