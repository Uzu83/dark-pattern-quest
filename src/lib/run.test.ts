import { describe, expect, it } from "vitest";
import { addHit, goTo, spot, startRun } from "./run";

describe("run", () => {
  it("開始時は開始画面だけを訪問済みにする", () => {
    const run = startRun("cancel", "home", 1000);
    expect(run).toMatchObject({ questId: "cancel", startedAt: 1000, screen: "home", visited: ["home"], hits: [], spotted: [] });
  });

  it("画面移動で訪問済みに加え、同じ画面は重複させない", () => {
    let run = startRun("cancel", "home", 0);
    run = goTo(run, "settings");
    run = goTo(run, "home");
    run = goTo(run, "settings");
    expect(run.screen).toBe("settings");
    expect(run.visited).toEqual(["home", "settings"]);
  });

  it("見抜いた行動は重複なしで記録する", () => {
    const run = spot(spot(startRun("cancel", "home", 0), 19), 19);
    expect(run.spotted).toEqual([19]);
  });

  it("引っかかりは回数として積み上がり、元の状態を書き換えない", () => {
    const run = startRun("cancel", "home", 0);
    const next = addHit(addHit(run, 6, 10), 6, 20);
    expect(run.hits).toHaveLength(0);
    expect(next.hits).toEqual([
      { patternId: 6, screen: "home", at: 10 },
      { patternId: 6, screen: "home", at: 20 },
    ]);
  });
});
