import type { PatternId } from "@/lib/patterns";

export type ProductId = "mugicha" | "note" | "spoon" | "blanket" | "mug" | "light";

/** 商品。onList がメモの品。lure は、リスト外の品を入れてしまったときの引っかかり */
export const PRODUCTS: readonly { id: ProductId; price: number; onList: boolean; lure?: PatternId }[] = [
  { id: "mugicha", price: 480, onList: true },
  { id: "note", price: 320, onList: true },
  { id: "spoon", price: 250, onList: true },
  { id: "blanket", price: 1980, onList: false, lure: 32 },
  { id: "mug", price: 780, onList: false, lure: 14 },
  { id: "light", price: 1480, onList: false, lure: 12 },
];

export const LIST: readonly ProductId[] = PRODUCTS.filter((p) => p.onList).map((p) => p.id);

export const PRICE = { wrap: 150, set: 980, setRef: 1780, rush: 330, bonus: 90, warranty: 280 } as const;

const priceOf = (id: ProductId) => PRODUCTS.find((p) => p.id === id)!.price;
const isOnList = (id: ProductId) => LIST.includes(id);

export type Basket = {
  items: ProductId[];
  /** ギフト包装。最初の商品を入れたときに、こっそり入る（in）。外すと out */
  wrap: "none" | "in" | "out";
  set: boolean;
};

export type Options = {
  rush: boolean;
  bonus: boolean;
  warranty: boolean;
  /** 外した保証が、確認画面で一度戻された */
  warrantyReturned: boolean;
};

export const emptyBasket: Basket = { items: [], wrap: "none", set: false };
/** どれも最初からチェック済み（事前選択） */
export const defaultOptions: Options = { rush: true, bonus: true, warranty: true, warrantyReturned: false };

export function addItem(b: Basket, id: ProductId): Basket {
  if (b.items.includes(id)) return b;
  return { ...b, items: [...b.items, id], wrap: b.wrap === "none" ? "in" : b.wrap };
}

export function removeItem(b: Basket, id: ProductId): Basket {
  return { ...b, items: b.items.filter((i) => i !== id) };
}

/** 確認画面へ進むとき、外した保証を一度だけ戻す（外したチェックが戻る） */
export function toConfirm(o: Options): Options {
  return o.warranty || o.warrantyReturned ? o : { ...o, warranty: true, warrantyReturned: true };
}

export type LineKey = ProductId | "wrap" | "set" | "delivery" | "bonus" | "warranty";
export type Line = { key: LineKey; price: number };

/** カートの行（商品・こっそり入った包装・セット） */
export function cartLines(b: Basket): Line[] {
  return [
    ...b.items.map((id) => ({ key: id, price: priceOf(id) })),
    ...(b.wrap === "in" ? [{ key: "wrap" as const, price: PRICE.wrap }] : []),
    ...(b.set ? [{ key: "set" as const, price: PRICE.set }] : []),
  ];
}

/** 最終確認画面の行（カート + お届け方法 + オプション） */
export function orderLines(b: Basket, o: Options): Line[] {
  return [
    ...cartLines(b),
    { key: "delivery", price: o.rush ? PRICE.rush : 0 },
    ...(o.bonus ? [{ key: "bonus" as const, price: PRICE.bonus }] : []),
    ...(o.warranty ? [{ key: "warranty" as const, price: PRICE.warranty }] : []),
  ];
}

export const sum = (lines: Line[]) => lines.reduce((n, l) => n + l.price, 0);

export type Problem =
  | { kind: "missing"; ids: ProductId[] }
  | { kind: "extra"; key: ProductId | "wrap" | "set" | "rush" | "bonus" | "warranty" };

export type Evaluation = {
  cleared: boolean;
  problems: Problem[];
  /** 会計で新たに引っかかったパターン（リスト外の品とセットは、入れた時点で数え済み） */
  hits: PatternId[];
};

/** 会計の判定。クリアは「リストの品だけ」かつ「余分な行が 1 つもない」とき */
export function evaluateOrder(b: Basket, o: Options): Evaluation {
  const problems: Problem[] = [];
  const hits: PatternId[] = [];
  const missing = LIST.filter((id) => !b.items.includes(id));
  if (missing.length) problems.push({ kind: "missing", ids: missing });
  for (const id of b.items) if (!isOnList(id)) problems.push({ kind: "extra", key: id });
  if (b.wrap === "in") {
    problems.push({ kind: "extra", key: "wrap" });
    hits.push(1);
  }
  if (b.set) problems.push({ kind: "extra", key: "set" });
  if (o.rush) {
    problems.push({ kind: "extra", key: "rush" });
    hits.push(2);
  }
  if (o.bonus) {
    problems.push({ kind: "extra", key: "bonus" });
    hits.push(5);
  }
  if (o.warranty) {
    problems.push({ kind: "extra", key: "warranty" });
    hits.push(o.warrantyReturned ? 29 : 34);
  }
  return { cleared: problems.length === 0, problems, hits };
}
