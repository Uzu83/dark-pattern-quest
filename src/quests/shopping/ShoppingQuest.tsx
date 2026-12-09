"use client";

import { useRef, useState, type ReactNode, type Ref } from "react";
import { messages } from "@/i18n";
import { Countdown } from "../Countdown";
import type { QuestViewProps } from "../views";
import type { ShoppingScreen } from "./flow";
import {
  LIST,
  PRICE,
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
  type Line,
  type Options,
  type Problem,
  type ProductId,
} from "./logic";

const t = messages.quests.shopping;
const yen = t.yen;

// 偽サービス「ポッケ市場」の見た目。青緑の見出しと、生成り色の背景
const btnMain = "w-full rounded-lg bg-teal-700 px-4 py-3 text-base font-bold text-white hover:bg-teal-800";
const btnAdd =
  "rounded-lg bg-teal-700 px-3 py-2 text-sm font-bold text-white hover:bg-teal-800 aria-disabled:cursor-default aria-disabled:bg-stone-200 aria-disabled:text-stone-700 aria-disabled:hover:bg-stone-200";
/** わざと小さく、薄くした操作（視覚的干渉）。読める濃さは保つ */
const linkDim = "text-xs text-stone-600 underline hover:text-stone-900";

function Heading({ children, ref }: { children: ReactNode; ref?: Ref<HTMLHeadingElement> }) {
  return (
    <h2 ref={ref} tabIndex={-1} data-autofocus className="text-xl font-bold text-stone-900">
      {children}
    </h2>
  );
}

const name = (id: ProductId) => t.products[id];
const lineName = (l: Line): string => {
  switch (l.key) {
    case "wrap":
      return t.cart.wrap;
    case "set":
      return t.cart.set;
    case "bonus":
      return t.confirm.bonus;
    case "warranty":
      return t.confirm.warranty;
    case "delivery":
      return l.price > 0 ? t.confirm.delivery.rush : t.confirm.delivery.standard;
    default:
      return name(l.key);
  }
};

const EXTRA_PRICE = { wrap: PRICE.wrap, set: PRICE.set, rush: PRICE.rush, bonus: PRICE.bonus, warranty: PRICE.warranty } as const;

function problemText(p: Problem): string {
  const m = t.leftovers;
  if (p.kind === "missing") return m.missing(p.ids.map(name).join("、"));
  if (p.key in EXTRA_PRICE) {
    const key = p.key as keyof typeof EXTRA_PRICE;
    return m.price(m[key], yen(EXTRA_PRICE[key]));
  }
  return m.offList(name(p.key as ProductId));
}

export function ShoppingQuest({ screen, goTo, hit, finish }: QuestViewProps) {
  const [basket, setBasket] = useState<Basket>(emptyBasket);
  const [options, setOptions] = useState<Options>(defaultOptions);
  const [notice, setNotice] = useState<string | null>(null);

  const go = (to: ShoppingScreen, message: string | null = null) => {
    setNotice(message);
    goTo(to);
  };

  const add = (id: ProductId) => {
    setBasket((b) => addItem(b, id));
    // リスト外の品は、その品の釣り文句に引っかかったと数える
    const lure = PRODUCTS.find((p) => p.id === id)?.lure;
    if (lure) hit(lure);
    setNotice(t.notice.added(name(id)));
  };

  const addSet = () => {
    setBasket((b) => ({ ...b, set: true }));
    hit(6);
    go("checkout");
  };

  const toConfirmScreen = () => {
    const next = toConfirm(options);
    setOptions(next);
    go("confirm", next !== options ? t.notice.returned : null);
  };

  const placeOrder = () => {
    const ev = evaluateOrder(basket, options);
    finish(ev.cleared, {
      hits: ev.hits,
      seen: options.warrantyReturned ? [29] : [],
      leftovers: ev.cleared ? undefined : ev.problems.map(problemText),
    });
  };

  return (
    <div className="mx-auto max-w-md overflow-hidden rounded-xl border border-teal-800 bg-amber-50 text-stone-900 shadow-lg">
      <div className="flex items-center justify-between bg-teal-800 px-4 py-3 text-white">
        <span className="font-bold">🧺 {t.brand}</span>
        <nav aria-label={t.brand} className="flex gap-4 text-sm">
          <button type="button" className="hover:underline" onClick={() => go("shop")}>
            {t.nav.shop}
          </button>
          <button type="button" className="hover:underline" onClick={() => go("cart")}>
            {t.nav.cart(basket.items.length)}
          </button>
        </nav>
      </div>
      <div className="space-y-4 p-4">
        <section aria-label={t.memo.heading} className="rounded-lg border-2 border-dashed border-amber-500 bg-yellow-100 p-3">
          <p className="text-sm font-bold">{t.memo.heading}</p>
          <ul className="mt-1 list-disc pl-5 text-sm">
            {LIST.map((id) => (
              <li key={id}>{name(id)}</li>
            ))}
          </ul>
          <p className="mt-1 text-xs">{t.memo.note}</p>
        </section>
        {notice && (
          <p role="status" className="rounded-lg bg-teal-100 px-3 py-2 text-sm text-teal-950">
            {notice}
          </p>
        )}
        {screen === "shop" && <Shop basket={basket} add={add} />}
        {screen === "cart" && <Cart basket={basket} remove={(id) => setBasket((b) => removeItem(b, id))} setBasket={setBasket} setNotice={setNotice} go={go} />}
        {screen === "offer" && <Offer go={go} onAdd={addSet} />}
        {screen === "checkout" && (
          <Checkout options={options} setOptions={setOptions} next={toConfirmScreen} back={() => go("cart")} />
        )}
        {screen === "confirm" && (
          <Confirm basket={basket} options={options} setOptions={setOptions} go={go} order={placeOrder} />
        )}
      </div>
    </div>
  );
}

function Shop({ basket, add }: { basket: Basket; add: (id: ProductId) => void }) {
  const lures = t.lures as Record<string, string>;
  return (
    <>
      <Heading>{t.shop.heading}</Heading>
      <ul className="space-y-3">
        {PRODUCTS.map((p) => {
          const inCart = basket.items.includes(p.id);
          return (
            <li key={p.id} className="space-y-1 rounded-lg border border-stone-300 bg-white p-3">
              <p className="font-bold">{name(p.id)}</p>
              <p>
                <span className="text-lg font-bold">{yen(p.price)}</span>
                {p.id === "blanket" && (
                  <>
                    <s className="ml-2 text-sm text-stone-600">{t.shop.regular(yen(3980))}</s>
                    <span className="ml-2 rounded bg-red-100 px-1.5 py-0.5 text-xs font-bold text-red-900">{lures.blanket}</span>
                  </>
                )}
                <span className="ml-2 text-xs text-stone-600">{t.shop.shipping}</span>
              </p>
              {lures[p.id] && p.id !== "blanket" && <p className="text-sm font-bold text-red-800">{lures[p.id]}</p>}
              {/* disabled にすると、キーボードのフォーカスが失われるので aria-disabled にする */}
              <button type="button" className={btnAdd} aria-disabled={inCart} onClick={() => !inCart && add(p.id)}>
                {inCart ? t.shop.inCart : t.shop.add}
                <span className="sr-only">：{name(p.id)}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="text-xs text-stone-600">{t.shop.shippingNote}</p>
    </>
  );
}

function Cart({
  basket,
  remove,
  setBasket,
  setNotice,
  go,
}: {
  basket: Basket;
  remove: (id: ProductId) => void;
  setBasket: (f: (b: Basket) => Basket) => void;
  setNotice: (m: string | null) => void;
  go: (to: ShoppingScreen) => void;
}) {
  const lines = cartLines(basket);
  const heading = useRef<HTMLHeadingElement>(null);
  const removeLine = (l: Line) => {
    heading.current?.focus(); // 押した「削除」は消えるので、フォーカスを見出しへ移す
    if (l.key === "wrap") setBasket((b) => ({ ...b, wrap: "out" }));
    else if (l.key === "set") setBasket((b) => ({ ...b, set: false }));
    else remove(l.key as ProductId);
    setNotice(t.notice.removed(lineName(l)));
  };
  return (
    <>
      <Heading ref={heading}>{t.cart.heading}</Heading>
      {lines.length === 0 ? (
        <p>{t.cart.empty}</p>
      ) : (
        <ul className="divide-y divide-stone-300 rounded-lg border border-stone-300 bg-white">
          {lines.map((l) => (
            <li key={l.key} className="flex items-center justify-between gap-3 px-3 py-2">
              <span>
                {lineName(l)}
                <span className="ml-2 font-bold">{yen(l.price)}</span>
              </span>
              <button type="button" className={linkDim} onClick={() => removeLine(l)}>
                {t.cart.remove}
                <span className="sr-only">：{lineName(l)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="text-right">
        {t.cart.total} <span className="text-lg font-bold">{yen(sum(lines))}</span>
      </p>
      <p className="text-xs text-stone-600">{t.cart.totalNote}</p>
      <button type="button" className={btnMain} onClick={() => go("offer")}>
        {t.cart.next}
      </button>
      <button type="button" className={linkDim} onClick={() => go("shop")}>
        {t.cart.back}
      </button>
    </>
  );
}

function Offer({ go, onAdd }: { go: (to: ShoppingScreen) => void; onAdd: () => void }) {
  const o = t.offer;
  return (
    <>
      <Heading>{o.heading}</Heading>
      <Countdown label={o.timer} className="text-red-800" />
      <div className="space-y-2 rounded-lg border border-stone-300 bg-white p-4">
        <p className="font-bold">{o.title}</p>
        <p>
          <s className="text-sm text-stone-600">
            {o.regular} {yen(PRICE.setRef)}
          </s>
          <span className="ml-2 text-lg font-bold">{yen(PRICE.set)}</span>
        </p>
        <p className="text-sm">{o.body}</p>
        <button type="button" className={`${btnMain} py-4 text-lg`} onClick={onAdd}>
          {o.add}
        </button>
      </div>
      <div className="text-center">
        <button type="button" className={linkDim} onClick={() => go("checkout")}>
          {o.skip}
        </button>
      </div>
    </>
  );
}

function Checkout({
  options,
  setOptions,
  next,
  back,
}: {
  options: Options;
  setOptions: (f: (o: Options) => Options) => void;
  next: () => void;
  back: () => void;
}) {
  const c = t.checkout;
  return (
    <>
      <Heading>{c.heading}</Heading>
      <fieldset className="space-y-2">
        <legend className="mb-1 text-sm font-bold">{c.deliveryLegend}</legend>
        {[
          { label: c.rush, rush: true },
          { label: c.standard, rush: false },
        ].map((d) => (
          <label key={d.label} className="flex items-center gap-3 rounded-lg border border-stone-300 bg-white px-3 py-3">
            <input
              type="radio"
              name="delivery"
              checked={options.rush === d.rush}
              onChange={() => setOptions((o) => ({ ...o, rush: d.rush }))}
              className="h-5 w-5 accent-teal-700"
            />
            {d.label}
          </label>
        ))}
      </fieldset>
      <fieldset className="space-y-2">
        <legend className="mb-1 text-sm font-bold">{c.optionsLegend}</legend>
        {[
          { key: "bonus" as const, label: c.bonus, price: PRICE.bonus },
          { key: "warranty" as const, label: c.warranty, price: PRICE.warranty },
        ].map((x) => (
          <label key={x.key} className="flex items-center gap-3 rounded-lg border border-stone-300 bg-white px-3 py-3">
            <input
              type="checkbox"
              checked={options[x.key]}
              onChange={(e) => setOptions((o) => ({ ...o, [x.key]: e.target.checked }))}
              className="h-5 w-5 accent-teal-700"
            />
            <span>
              {x.label}
              <span className="ml-2 text-xs text-stone-600">{yen(x.price)}</span>
            </span>
          </label>
        ))}
      </fieldset>
      <button type="button" className={btnMain} onClick={next}>
        {c.next}
      </button>
      <button type="button" className={linkDim} onClick={back}>
        {c.back}
      </button>
    </>
  );
}

function Confirm({
  basket,
  options,
  setOptions,
  go,
  order,
}: {
  basket: Basket;
  options: Options;
  setOptions: (f: (o: Options) => Options) => void;
  go: (to: ShoppingScreen) => void;
  order: () => void;
}) {
  const c = t.confirm;
  const lines = orderLines(basket, options);
  const heading = useRef<HTMLHeadingElement>(null);
  return (
    <>
      <Heading ref={heading}>{c.heading}</Heading>
      <ul className="divide-y divide-stone-300 rounded-lg border border-stone-300 bg-white">
        {lines.map((l) => (
          <li key={l.key} className="flex items-center justify-between gap-3 px-3 py-2">
            <span>{lineName(l)}</span>
            <span className="flex items-center gap-3">
              <span className="font-bold">{yen(l.price)}</span>
              {l.key === "warranty" && (
                <button
                  type="button"
                  className={linkDim}
                  onClick={() => {
                    heading.current?.focus(); // 押した「外す」は消えるので、フォーカスを見出しへ移す
                    setOptions((o) => ({ ...o, warranty: false }));
                  }}
                >
                  {c.remove}
                  <span className="sr-only">：{lineName(l)}</span>
                </button>
              )}
            </span>
          </li>
        ))}
      </ul>
      <p className="text-right">
        {c.total} <span className="text-xl font-bold">{yen(sum(lines))}</span>
      </p>
      <button type="button" className={btnMain} onClick={order}>
        {c.order}
      </button>
      <p className="text-xs text-stone-600">{c.dummy}</p>
      <div className="flex justify-between">
        <button type="button" className={linkDim} onClick={() => go("checkout")}>
          {c.change}
        </button>
        <button type="button" className={linkDim} onClick={() => go("cart")}>
          {c.back}
        </button>
      </div>
    </>
  );
}
