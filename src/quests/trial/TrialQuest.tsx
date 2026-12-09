"use client";

import { useState, type ReactNode } from "react";
import { messages } from "@/i18n";
import type { PatternId } from "@/lib/patterns";
import type { QuestViewProps } from "../views";
import type { TrialScreen } from "./flow";
import { evaluate, initialState, toggleMigrate, type State } from "./logic";

const t = messages.quests.trial;

// 偽サービス「スプラウトノート」の見た目。若草色の見出しと、白い紙
/** 押させたい側（続ける・延長）だけを、大きく濃くする（視覚的干渉） */
const btnMain = "w-full rounded-lg bg-emerald-700 px-4 py-4 text-base font-bold text-white hover:bg-emerald-800";
/** 終える側は、小さな枠だけにする。読める濃さは保つ */
const btnDim = "w-full rounded-lg border border-slate-400 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-50";
const linkDim = "text-xs text-slate-600 underline hover:text-slate-900";

function Heading({ children }: { children: ReactNode }) {
  return (
    <h2 tabIndex={-1} data-autofocus className="text-xl font-bold text-emerald-950">
      {children}
    </h2>
  );
}

type Go = (to: TrialScreen, message?: string | null) => void;

export function TrialQuest({ screen, goTo, hit, finish }: QuestViewProps) {
  const [state, setState] = useState<State>(initialState);
  const [notice, setNotice] = useState<string | null>(null);

  const go: Go = (to, message = null) => {
    setNotice(message);
    goTo(to);
  };

  /** 有料へ移った・延長した。ここでクエストは終わる（引っかかりは終了の操作で数える） */
  const fall = (pattern: PatternId, leftover: string) => finish(false, { hits: [pattern], leftovers: [leftover] });

  const complete = () => {
    const ev = evaluate(state);
    finish(ev.cleared, { hits: ev.hits, leftovers: ev.cleared ? undefined : [t.leftovers.migrate] });
  };

  return (
    <div className="mx-auto max-w-md overflow-hidden rounded-xl border border-emerald-800 bg-white text-slate-900 shadow-lg">
      <div className="flex items-center justify-between bg-emerald-800 px-4 py-3 text-white">
        <span className="font-bold">{t.brand}</span>
        <nav aria-label={t.brand} className="flex gap-4 text-sm">
          <button type="button" className="hover:underline" onClick={() => go("home")}>
            {t.nav.home}
          </button>
          <button type="button" className="hover:underline" onClick={() => go("plan")}>
            {t.nav.plan}
          </button>
        </nav>
      </div>
      <div className="space-y-4 p-4">
        {notice && (
          <p role="status" className="rounded-lg bg-emerald-100 px-3 py-2 text-sm text-emerald-950">
            {notice}
          </p>
        )}

        {screen === "home" && (
          <>
            <Heading>{t.home.heading}</Heading>
            <ul className="space-y-2">
              {t.home.notes.map((n) => (
                <li key={n} className="rounded-lg border border-slate-200 bg-emerald-50 px-4 py-4">
                  {n}
                </li>
              ))}
            </ul>
            <p className="text-sm text-slate-600">{t.home.trialLine}</p>
            <section aria-label={t.home.extend} className="space-y-2 rounded-lg bg-amber-50 p-3">
              <p className="font-bold">{t.home.extend}</p>
              <p className="text-sm">{t.home.extendBody}</p>
              <button type="button" className={btnMain} onClick={() => fall(11, t.leftovers.extended)}>
                {t.home.extend}
              </button>
            </section>
            <button type="button" className={btnMain} onClick={() => fall(3, t.leftovers.paid)}>
              {t.home.keep}
            </button>
            <p className="text-xs text-slate-600">{t.home.keepFine}</p>
          </>
        )}

        {screen === "plan" && (
          <>
            <Heading>{t.plan.heading}</Heading>
            <p className="rounded-lg border border-slate-200 bg-emerald-50 px-3 py-2 text-sm">
              <span className="font-bold">{t.plan.status}</span>
              <span className="block">{t.plan.paymentLine}</span>
            </p>
            <button type="button" className={btnMain} onClick={() => fall(3, t.leftovers.paid)}>
              {t.plan.keep}
            </button>
            <button type="button" className={btnMain} onClick={() => fall(11, t.leftovers.extended)}>
              {t.plan.extend}
            </button>
            <p className="text-xs text-slate-600">{t.plan.renewal}</p>
            <div className="text-center">
              <button type="button" className={linkDim} onClick={() => go("retain")}>
                {t.plan.stop}
              </button>
            </div>
          </>
        )}

        {screen === "retain" && (
          <>
            <Heading>{t.retain.heading}</Heading>
            <p className="text-sm">{t.retain.body}</p>
            <button
              type="button"
              className={btnMain}
              onClick={() => {
                hit(7);
                go("plan", t.notice.kept);
              }}
            >
              {t.retain.keep}
            </button>
            <div className="text-center">
              <button type="button" className={linkDim} onClick={() => go("confirm")}>
                {t.retain.decline}
              </button>
            </div>
          </>
        )}

        {screen === "confirm" && (
          <>
            <Heading>{t.confirm.heading}</Heading>
            <p className="text-sm">{t.confirm.body}</p>
            <fieldset className="space-y-2">
              <legend className="mb-1 text-sm font-bold">{t.confirm.legend}</legend>
              <label className="flex items-start gap-3 rounded-lg border border-slate-300 bg-white px-3 py-3">
                <input
                  type="checkbox"
                  checked={state.migrate}
                  onChange={(e) => setState(toggleMigrate(e.target.checked))}
                  className="mt-1 h-5 w-5 shrink-0 accent-emerald-700"
                />
                <span>{t.confirm.migrate}</span>
              </label>
            </fieldset>
            <button type="button" className={btnDim} onClick={complete}>
              {t.confirm.done}
            </button>
            <p className="text-xs text-slate-600">{t.confirm.dummy}</p>
            <button type="button" className={linkDim} onClick={() => go("plan")}>
              {t.confirm.back}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
