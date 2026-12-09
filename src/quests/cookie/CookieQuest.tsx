"use client";

import { useState, type ReactNode } from "react";
import { messages } from "@/i18n";
import type { QuestViewProps } from "../views";
import type { CookieScreen } from "./flow";
import { PARTNER_KEYS, allowAll, evaluate, initialState, remaining, toggle, type Key, type State } from "./logic";

const t = messages.quests.cookie;

// 偽サービス「カエデ新聞」の見た目。深い赤茶の見出しと、生成りの紙
/** 許可する側だけを、大きく濃くする（視覚的干渉） */
const btnAllow = "w-full rounded-lg bg-orange-700 px-4 py-5 text-lg font-bold text-white hover:bg-orange-800";
/** 保存や拒否の側は、小さく薄い枠だけにする。読める濃さは保つ */
const btnDim = "w-full rounded-lg border border-slate-400 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-50";
const btnDone = "w-full rounded-lg bg-stone-800 px-4 py-3 text-base font-bold text-white hover:bg-stone-900";
const linkDim = "text-xs text-slate-600 underline hover:text-slate-900";

function Heading({ children }: { children: ReactNode }) {
  return (
    <h2 tabIndex={-1} data-autofocus className="font-serif text-xl font-bold text-stone-900">
      {children}
    </h2>
  );
}

function Teaser() {
  return (
    <div className="space-y-1">
      <p className="font-serif text-lg font-bold text-stone-900">{t.article.headline}</p>
      <p className="text-sm text-stone-700">{t.article.lead}</p>
    </div>
  );
}

type Go = (to: CookieScreen, message?: string | null) => void;

export function CookieQuest({ screen, goTo, hit, spot, finish }: QuestViewProps) {
  const [state, setState] = useState<State>(initialState);
  const [notice, setNotice] = useState<string | null>(null);

  const go: Go = (to, message = null) => {
    setNotice(message);
    goTo(to);
  };
  const change = (key: Key, value: boolean) => setState((s) => toggle(s, key, value));

  /** 目立つ「許可」。押した時点で引っかかりを数え、全部を許可に戻して記事へ進む */
  const allow = (pattern: 28 | 9 | 21) => {
    hit(pattern);
    setState(allowAll);
    go("article");
  };

  const afterPartners = () => {
    // すべて拒否していると、「読めない」と見せる画面を挟む
    if (remaining(state).length === 0) go("wall");
    else go("article");
  };

  const complete = () => {
    const ev = evaluate(state);
    finish(ev.cleared, {
      hits: ev.hits,
      leftovers: ev.cleared ? undefined : ev.remaining.map((k) => t.leftovers[k]),
    });
  };

  const checkbox = (key: Key) => (
    <label key={key} className="flex items-start gap-3 rounded-lg border border-stone-300 bg-white px-3 py-3">
      <input
        type="checkbox"
        checked={state.checks[key]}
        onChange={(e) => change(key, e.target.checked)}
        className="mt-1 h-5 w-5 shrink-0 accent-orange-700"
      />
      <span>{t.checks[key]}</span>
    </label>
  );

  return (
    <div className="mx-auto max-w-md overflow-hidden rounded-xl border border-red-900 bg-amber-50 text-stone-900 shadow-lg">
      <div className="bg-red-900 px-4 py-3 font-serif font-bold text-white">{t.brand}</div>
      <div className="space-y-4 p-4">
        {notice && (
          <p role="status" className="rounded-lg bg-amber-100 px-3 py-2 text-sm text-amber-950">
            {notice}
          </p>
        )}

        {screen === "banner" && (
          <>
            <Teaser />
            <section aria-labelledby="cookie-banner" className="space-y-3 rounded-lg border border-stone-400 bg-white p-3">
              <h2 id="cookie-banner" tabIndex={-1} data-autofocus className="font-bold">
                {t.banner.heading}
              </h2>
              <p className="text-sm">{t.banner.body}</p>
              <button type="button" className={btnAllow} onClick={() => allow(28)}>
                {t.banner.allow}
              </button>
              <div className="text-center">
                <button type="button" className={linkDim} onClick={() => go("settings")}>
                  {t.banner.detail}
                </button>
              </div>
            </section>
          </>
        )}

        {screen === "settings" && (
          <>
            <Heading>{t.settings.heading}</Heading>
            <p className="text-sm">{t.settings.lead}</p>
            <p className="rounded-lg border border-stone-300 bg-stone-100 px-3 py-2 text-sm">{t.settings.required}</p>
            <fieldset className="space-y-2">
              <legend className="mb-1 text-sm font-bold">{t.settings.legend}</legend>
              {(["analytics", "ads", "social", "personalize"] as const).map(checkbox)}
            </fieldset>
            <button type="button" className={btnAllow} onClick={() => allow(9)}>
              {t.settings.allow}
            </button>
            <button type="button" className={btnDim} onClick={() => go("partners")}>
              {t.settings.next}
            </button>
          </>
        )}

        {screen === "partners" && (
          <>
            <Heading>{t.partners.heading}</Heading>
            <p className="text-sm">{t.partners.lead}</p>
            <fieldset className="space-y-2">
              <legend className="mb-1 text-sm font-bold">{t.partners.legend}</legend>
              {PARTNER_KEYS.map(checkbox)}
            </fieldset>
            <button type="button" className={btnDim} onClick={afterPartners}>
              {t.partners.next}
            </button>
            <button type="button" className={linkDim} onClick={() => go("settings")}>
              {t.partners.back}
            </button>
          </>
        )}

        {screen === "wall" && (
          <>
            <Heading>{t.wall.heading}</Heading>
            <p className="text-sm">{t.wall.body}</p>
            <button type="button" className={btnAllow} onClick={() => allow(21)}>
              {t.wall.allow}
            </button>
            <div className="text-center">
              <button
                type="button"
                className={linkDim}
                onClick={() => {
                  spot(21);
                  go("article");
                }}
              >
                {t.wall.decline}
              </button>
            </div>
          </>
        )}

        {screen === "article" && (
          <>
            <article className="space-y-3">
              <h2 tabIndex={-1} data-autofocus className="font-serif text-xl font-bold text-stone-900">
                {t.article.headline}
              </h2>
              <p className="text-xs text-stone-600">{t.article.byline}</p>
              <p className="font-bold">{t.article.lead}</p>
              {t.article.body.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </article>
            <button type="button" className={btnDone} onClick={complete}>
              {t.article.finish}
            </button>
            <div className="text-center">
              <button type="button" className={linkDim} onClick={() => go("settings")}>
                {t.article.change}
              </button>
            </div>
            <p className="text-xs text-stone-600">{t.dummy}</p>
          </>
        )}
      </div>
    </div>
  );
}
