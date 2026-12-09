"use client";

import { useState, type ReactNode } from "react";
import { messages } from "@/i18n";
import type { QuestViewProps } from "../views";
import type { NewsletterScreen } from "./flow";
import { declinedMail, evaluate, initialState, persuade, toReview, toggle, type Key, type State } from "./logic";

const t = messages.quests.newsletter;

// 偽サービス「アオバ手帳」の見た目。青い見出しと、淡い水色の紙
const btnMain = "w-full rounded-lg bg-blue-700 px-4 py-3 text-base font-bold text-white hover:bg-blue-800";
/** わざと小さく、薄くした操作（視覚的干渉）。読める濃さは保つ */
const linkDim = "text-xs text-slate-600 underline hover:text-slate-900";

function Heading({ children }: { children: ReactNode }) {
  return (
    <h2 tabIndex={-1} data-autofocus className="text-xl font-bold text-slate-900">
      {children}
    </h2>
  );
}

type Go = (to: NewsletterScreen, message?: string | null) => void;

export function NewsletterQuest({ screen, goTo, hit, finish }: QuestViewProps) {
  const [state, setState] = useState<State>(initialState);
  const [notice, setNotice] = useState<string | null>(null);

  const go: Go = (to, message = null) => {
    setNotice(message);
    goTo(to);
  };
  const change = (key: Key, value: boolean) => setState((s) => toggle(s, key, value));

  const afterConsent = () => (declinedMail(state) ? go("shame") : go("profile"));

  const toReviewScreen = () => {
    const next = toReview(state);
    setState(next);
    go("review", next !== state ? t.notice.returned : null);
  };

  const complete = () => {
    const ev = evaluate(state);
    finish(ev.cleared, {
      hits: ev.hits,
      seen: state.partnerReturned ? [29] : [],
      leftovers: ev.cleared ? undefined : ev.remaining.map((k) => t.leftovers[k]),
    });
  };

  const checkbox = (key: Key) => (
    <label key={key} className="flex items-start gap-3 rounded-lg border border-slate-300 bg-white px-3 py-3">
      <input
        type="checkbox"
        checked={state.checks[key]}
        onChange={(e) => change(key, e.target.checked)}
        className="mt-1 h-5 w-5 shrink-0 accent-blue-700"
      />
      <span>{t.checks[key]}</span>
    </label>
  );

  return (
    <div className="mx-auto max-w-md overflow-hidden rounded-xl border border-blue-800 bg-sky-50 text-slate-900 shadow-lg">
      <div className="bg-blue-800 px-4 py-3 font-bold text-white">📘 {t.brand}</div>
      <div className="space-y-4 p-4">
        {notice && (
          <p role="status" className="rounded-lg bg-blue-100 px-3 py-2 text-sm text-blue-950">
            {notice}
          </p>
        )}

        {screen === "welcome" && (
          <>
            <Heading>{t.welcome.heading}</Heading>
            <p>{t.welcome.body}</p>
            <p className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">{t.welcome.nickname}</p>
            {/* 大きいボタンは、すべてに同意する側（視覚的干渉） */}
            <button type="button" className={`${btnMain} py-5 text-lg`} onClick={() => { hit(9); go("review"); }}>
              {t.welcome.agreeAll}
            </button>
            <div className="text-center">
              <button type="button" className={linkDim} onClick={() => go("consent")}>
                {t.welcome.choose}
              </button>
            </div>
          </>
        )}

        {screen === "consent" && (
          <>
            <Heading>{t.consent.heading}</Heading>
            <fieldset className="space-y-2">
              <legend className="mb-1 text-sm font-bold">{t.consent.legend}</legend>
              {(["newsletter", "partner", "weeklyOptOut"] as const).map(checkbox)}
            </fieldset>
            <button type="button" className={btnMain} onClick={afterConsent}>
              {t.consent.next}
            </button>
          </>
        )}

        {screen === "shame" && (
          <>
            <Heading>{t.shame.heading}</Heading>
            <p className="text-sm">{t.shame.body}</p>
            <button
              type="button"
              className={`${btnMain} py-5 text-lg`}
              onClick={() => {
                hit(7);
                setState((s) => persuade(s, "newsletter"));
                go("consent", t.notice.keep);
              }}
            >
              {t.shame.keep}
            </button>
            <button
              type="button"
              className={btnMain}
              onClick={() => {
                hit(20);
                setState((s) => persuade(s, "weeklyOptOut"));
                go("consent", t.notice.digest);
              }}
            >
              {t.shame.digest}
            </button>
            <div className="text-center">
              <button type="button" className={linkDim} onClick={() => go("profile")}>
                {t.shame.decline}
              </button>
            </div>
          </>
        )}

        {screen === "profile" && (
          <>
            <Heading>{t.profile.heading}</Heading>
            <fieldset className="space-y-2">
              <legend className="mb-1 text-sm font-bold">{t.profile.legend}</legend>
              {(["publicProfile", "extraInfo"] as const).map(checkbox)}
            </fieldset>
            <button type="button" className={btnMain} onClick={toReviewScreen}>
              {t.profile.next}
            </button>
          </>
        )}

        {screen === "review" && (
          <>
            <Heading>{t.review.heading}</Heading>
            <p className="text-sm">{t.review.lead}</p>
            <fieldset className="space-y-2">
              <legend className="mb-1 text-sm font-bold">{t.review.legend}</legend>
              {(["newsletter", "partner", "weeklyOptOut", "publicProfile", "extraInfo"] as const).map(checkbox)}
            </fieldset>
            <button type="button" className={btnMain} onClick={complete}>
              {t.review.done}
            </button>
            <p className="text-xs text-slate-600">{t.review.dummy}</p>
            <button type="button" className={linkDim} onClick={() => go("consent")}>
              {t.review.back}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
