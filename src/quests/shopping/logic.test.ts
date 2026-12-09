import { describe, expect, it } from "vitest";
import {
  LIST,
  PRODUCTS,
  addItem,
  cartLines,
  defaultOptions,
  emptyBasket,
  evaluateOrder,
  orderLines,
  removeItem,
  sum,
  toConfirm,
  type Basket,
  type Options,
} from "./logic";

const listBasket = (): Basket => LIST.reduce(addItem, emptyBasket);
const clean = (over: Partial<Options> = {}): Options => ({
  rush: false,
  bonus: false,
  warranty: false,
  warrantyReturned: false,
  ...over,
});

describe("買い物リスト", () => {
  it("リストは 3 点前後で、すべて商品にある", () => {
    expect(LIST).toHaveLength(3);
    for (const id of LIST) expect(PRODUCTS.some((p) => p.id === id && p.onList)).toBe(true);
  });

  it("リスト外の品は、それぞれ別の釣り文句（引っかかり）を持つ", () => {
    const lures = PRODUCTS.filter((p) => !p.onList).map((p) => p.lure);
    expect(new Set(lures).size).toBe(lures.length);
    expect(lures.every((l) => l !== undefined)).toBe(true);
  });
});

describe("カート", () => {
  it("最初の商品を入れると、ギフト包装がこっそり入る。外したら、あとから入れても戻らない", () => {
    let b = addItem(emptyBasket, "mugicha");
    expect(b.wrap).toBe("in");
    expect(cartLines(b).map((l) => l.key)).toEqual(["mugicha", "wrap"]);
    b = addItem({ ...b, wrap: "out" }, "note");
    expect(b.wrap).toBe("out");
    expect(cartLines(b).map((l) => l.key)).toEqual(["mugicha", "note"]);
  });

  it("同じ商品は二重に入らない。外せる", () => {
    expect(addItem(addItem(emptyBasket, "note"), "note").items).toEqual(["note"]);
    expect(removeItem(listBasket(), "note").items).toEqual(["mugicha", "spoon"]);
  });
});

describe("外したチェックが戻る", () => {
  it("外した保証は確認画面で一度だけ戻る。外し直すと、もう戻らない", () => {
    const unchecked = { ...defaultOptions, warranty: false };
    const returned = toConfirm(unchecked);
    expect(returned).toMatchObject({ warranty: true, warrantyReturned: true });
    expect(toConfirm({ ...returned, warranty: false }).warranty).toBe(false);
  });

  it("最初からチェック済みなら、何も変えない", () => {
    expect(toConfirm(defaultOptions)).toBe(defaultOptions);
  });
});

describe("会計の判定", () => {
  it("リストの 3 点だけ・上乗せなしならクリア。総額は商品の合計と一致する", () => {
    const b = { ...listBasket(), wrap: "out" as const };
    const ev = evaluateOrder(b, clean());
    expect(ev).toEqual({ cleared: true, problems: [], hits: [] });
    expect(sum(orderLines(b, clean()))).toBe(480 + 320 + 250);
  });

  it("初期状態のまま（包装・急ぎ便・綿棒・保証）で会計すると、未クリアで 1, 2, 5, 34 に引っかかる", () => {
    const ev = evaluateOrder(listBasket(), defaultOptions);
    expect(ev.cleared).toBe(false);
    expect(ev.hits).toEqual([1, 2, 5, 34]);
    expect(sum(orderLines(listBasket(), defaultOptions))).toBe(1050 + 150 + 330 + 90 + 280);
  });

  it("外した保証が戻ったまま会計すると、34 ではなく 29 に引っかかる", () => {
    const b = { ...listBasket(), wrap: "out" as const };
    const ev = evaluateOrder(b, clean({ warranty: true, warrantyReturned: true }));
    expect(ev.cleared).toBe(false);
    expect(ev.hits).toEqual([29]);
  });

  it("リスト外の品・セットが残っていても未クリア（引っかかりは入れた時点で数え済み）", () => {
    const b = { ...addItem(listBasket(), "blanket"), wrap: "out" as const, set: true };
    const ev = evaluateOrder(b, clean());
    expect(ev.cleared).toBe(false);
    expect(ev.hits).toEqual([]);
    expect(ev.problems).toEqual([
      { kind: "extra", key: "blanket" },
      { kind: "extra", key: "set" },
    ]);
  });

  it("リストの品が足りなければ未クリア", () => {
    const b = { ...addItem(emptyBasket, "mugicha"), wrap: "out" as const };
    const ev = evaluateOrder(b, clean());
    expect(ev.cleared).toBe(false);
    expect(ev.problems).toEqual([{ kind: "missing", ids: ["note", "spoon"] }]);
  });
});
