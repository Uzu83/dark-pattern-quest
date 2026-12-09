import { describe, expect, it } from "vitest";
import { evaluate, initialState, toggleMigrate } from "./logic";

describe("トライアルの終了", () => {
  it("有料への自動移行は、最初からチェック済み", () => {
    expect(initialState.migrate).toBe(true);
  });

  it("チェックを外して終了するとクリア", () => {
    expect(evaluate(toggleMigrate(false))).toEqual({ cleared: true, hits: [] });
  });

  it("触らずに終了すると未クリアで、静かな自動更新（39）に引っかかる", () => {
    expect(evaluate(initialState)).toEqual({ cleared: false, hits: [39] });
  });

  it("自分でチェックし直した場合は、未クリアだが引っかかりには数えない", () => {
    expect(evaluate(toggleMigrate(true))).toEqual({ cleared: false, hits: [] });
  });
});
