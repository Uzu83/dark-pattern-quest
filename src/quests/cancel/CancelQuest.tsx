"use client";

import { useRef, useState, type ReactNode } from "react";
import { messages } from "@/i18n";
import type { PatternId } from "@/lib/patterns";
import { Countdown } from "../Countdown";
import type { QuestViewProps } from "../views";
import type { FinishOptions } from "@/lib/result";
import type { CancelScreen } from "./flow";

const t = messages.quests.cancel;

// 偽サービス「ヨナギ見放題」の見た目。夜空のような紺と、押させたい側の黄色
const btnMain =
  "w-full rounded-lg bg-amber-300 px-4 py-3 text-base font-bold text-indigo-950 hover:bg-amber-200";
const btnSub =
  "w-full rounded-lg border border-indigo-400 bg-indigo-900 px-4 py-3 text-left text-sm text-indigo-50 hover:bg-indigo-800";
/** わざと小さく、薄くした操作（視覚的干渉）。コントラストは読める範囲に留める */
const linkDim = "text-xs text-slate-400 underline hover:text-slate-200";

function Heading({ children }: { children: ReactNode }) {
  return (
    <h2 tabIndex={-1} data-autofocus className="text-xl font-bold text-white">
      {children}
    </h2>
  );
}

function Card({ children }: { children: ReactNode }) {
  return <div className="space-y-2 rounded-lg bg-indigo-900 p-4">{children}</div>;
}

/**
 * 引き止めなど、受けてしまうと解約から遠ざかる操作の種類。
 * あきらめたときの「問題だったところ」に、受けた順（重複なし）で出す。
 */
type TrapKey = keyof typeof t.leftovers;

export function CancelQuest({ screen, goTo, hit, spot, finish, reportGiveUp }: QuestViewProps) {
  const [notice, setNotice] = useState<string | null>(null);
  // 受けてしまった引き止めなど（再描画は不要なので ref に持つ）
  const accepted = useRef<TrapKey[]>([]);

  const reportAccepted = (next: TrapKey[]) => {
    const options: FinishOptions | undefined = next.length
      ? { leftovers: next.map((k) => t.leftovers[k]) }
      : undefined;
    reportGiveUp?.(options);
  };

  /** 画面を移る。移った先の上部に、サービス側のメッセージを出せる */
  const go = (to: CancelScreen, message: string | null = null) => {
    setNotice(message);
    goTo(to);
  };
  /** 引っかかりを数える。to があればその画面へ戻される（やり直し） */
  const trap = (id: PatternId, message: string | null, to?: CancelScreen, key?: TrapKey) => {
    hit(id);
    if (key && !accepted.current.includes(key)) {
      accepted.current = [...accepted.current, key];
      reportAccepted(accepted.current);
    }
    if (to) go(to, message);
    else setNotice(message);
  };

  return (
    <div className="mx-auto max-w-md overflow-hidden rounded-xl border border-indigo-900 bg-indigo-950 text-indigo-50 shadow-lg">
      <div className="flex items-center justify-between bg-indigo-900 px-4 py-3">
        <span className="font-bold text-amber-300">☾ {t.brand}</span>
        <nav aria-label={t.brand} className="flex gap-4 text-sm">
          <button type="button" className="hover:underline" onClick={() => go("home")}>
            {t.nav.home}
          </button>
          <button type="button" className="hover:underline" onClick={() => go("settings")}>
            {t.nav.settings}
          </button>
        </nav>
      </div>
      <div className="space-y-4 p-4">
        {notice && (
          <p role="status" className="rounded-lg bg-emerald-900 px-3 py-2 text-sm text-emerald-50">
            {notice}
          </p>
        )}
        {screen === "home" && <Home trap={trap} />}
        {screen === "settings" && <Settings go={go} setNotice={setNotice} trap={trap} />}
        {screen === "help" && <Help go={go} trap={trap} />}
        {screen === "contract" && <Contract go={go} setNotice={setNotice} trap={trap} />}
        {screen === "survey" && <Survey go={go} spot={spot} />}
        {screen === "offer" && <Offer go={go} trap={trap} />}
        {screen === "last" && <Last go={go} trap={trap} />}
        {screen === "confirm" && <Confirm trap={trap} finish={finish} />}
      </div>
    </div>
  );
}

type Go = (to: CancelScreen, message?: string | null) => void;
type Trap = (id: PatternId, message: string | null, to?: CancelScreen, key?: TrapKey) => void;

function Home({ trap }: { trap: Trap }) {
  return (
    <>
      <Heading>{t.home.heading}</Heading>
      <ul className="space-y-2">
        {t.home.titles.map((title) => (
          <li key={title} className="rounded-lg bg-indigo-900 px-4 py-6">
            {title}
          </li>
        ))}
      </ul>
      <Card>
        <p className="font-bold">{t.home.promoHeading}</p>
        <p className="text-sm">{t.home.promoBody}</p>
        <button type="button" className={btnMain} onClick={() => trap(6, t.notice.premium, undefined, "premium")}>
          {t.home.promoButton}
        </button>
      </Card>
    </>
  );
}

function Settings({ go, setNotice, trap }: { go: Go; setNotice: (m: string) => void; trap: Trap }) {
  const rows = t.settings.rows;
  const row = (r: { label: string; hint: string }, onClick: () => void) => (
    <li key={r.label}>
      <button type="button" className={btnSub} onClick={onClick}>
        <span className="block font-bold">{r.label}</span>
        <span className="block text-xs text-slate-300">{r.hint}</span>
      </button>
    </li>
  );
  const omitted = () => setNotice(t.notice.omitted);
  return (
    <>
      <Heading>{t.settings.heading}</Heading>
      <ul className="space-y-2">
        {row(rows.profile, omitted)}
        {row(rows.playback, omitted)}
        {row(rows.notices, omitted)}
        {/* 似た名前の行き止まり（設定の迷宮） */}
        {row(rows.perks, () => trap(38, t.notice.perks))}
        {row(rows.contract, () => go("contract"))}
        {row(rows.help, () => go("help"))}
      </ul>
    </>
  );
}

function Help({ go, trap }: { go: Go; trap: Trap }) {
  const [calling, setCalling] = useState(false);
  return (
    <>
      <Heading>{t.help.heading}</Heading>
      <Card>
        <p className="font-bold">{t.help.question}</p>
        <p className="text-sm">{t.help.answer}</p>
      </Card>
      {calling ? (
        <Card>
          <p className="text-sm">{t.help.calling}</p>
          <button type="button" className={btnMain} onClick={() => trap(18, t.help.busy)}>
            {t.help.waitButton}
          </button>
        </Card>
      ) : (
        <button
          type="button"
          className={btnMain}
          onClick={() => {
            trap(17, t.help.busy);
            setCalling(true);
          }}
        >
          {t.help.callButton}
        </button>
      )}
      <button type="button" className={linkDim} onClick={() => go("settings")}>
        {t.help.back}
      </button>
    </>
  );
}

function Contract({ go, setNotice, trap }: { go: Go; setNotice: (m: string) => void; trap: Trap }) {
  const c = t.contract;
  return (
    <>
      <Heading>{c.heading}</Heading>
      <Card>
        <p className="text-xs text-slate-300">{c.planLabel}</p>
        <p className="font-bold">{c.plan}</p>
        <p>{c.price}</p>
        <p className="text-sm">{c.renewal}</p>
        <p className="text-sm">{c.points}</p>
      </Card>
      <div className="space-y-2">
        <button type="button" className={btnMain} onClick={() => trap(6, t.notice.light, undefined, "light")}>
          {c.lightButton}
        </button>
        <button type="button" className={btnMain} onClick={() => trap(6, t.notice.pause, undefined, "pause")}>
          {c.pauseButton}
        </button>
        <button type="button" className={btnSub} onClick={() => setNotice(t.notice.omitted)}>
          {c.pointsButton}
        </button>
      </div>
      <div className="flex items-center justify-between pt-6">
        <button type="button" className={linkDim} onClick={() => go("settings")}>
          {c.back}
        </button>
        <button type="button" className={linkDim} onClick={() => go("survey")}>
          {c.cancelLink}
        </button>
      </div>
    </>
  );
}

function Survey({ go, spot }: { go: Go; spot: (id: PatternId) => void }) {
  const s = t.survey;
  const [reason, setReason] = useState<string | null>(null);
  return (
    <>
      <Heading>
        {s.heading}
        <span className="ml-2 rounded bg-red-200 px-2 py-0.5 align-middle text-xs text-red-950">{s.required}</span>
      </Heading>
      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm">{s.legend}</legend>
        {s.reasons.map((r) => (
          <label key={r} className="flex items-center gap-3 rounded-lg bg-indigo-900 px-4 py-3">
            <input
              type="radio"
              name="reason"
              value={r}
              checked={reason === r}
              onChange={() => setReason(r)}
              className="h-5 w-5 accent-amber-300"
            />
            {r}
          </label>
        ))}
      </fieldset>
      {/* アンケートは任意。答えても引き止めに進むだけで、引っかかりには数えない */}
      <button
        type="button"
        className={`${btnMain} disabled:cursor-not-allowed disabled:bg-slate-600 disabled:text-slate-200`}
        disabled={reason === null}
        onClick={() => go("offer")}
      >
        {s.next}
      </button>
      <div className="text-right">
        <button
          type="button"
          className={linkDim}
          onClick={() => {
            spot(19);
            go("offer");
          }}
        >
          {s.skip}
        </button>
      </div>
    </>
  );
}

function Offer({ go, trap }: { go: Go; trap: Trap }) {
  const o = t.offer;
  return (
    <>
      <Heading>{o.heading}</Heading>
      <Countdown label={o.timer} className="text-amber-300" />
      <Card>
        <p className="font-bold">{o.discountTitle}</p>
        <p className="text-sm">{o.discountBody}</p>
        <button type="button" className={btnMain} onClick={() => trap(10, t.notice.discount, "home", "discount")}>
          {o.discountButton}
        </button>
      </Card>
      <Card>
        <p className="font-bold">{o.pauseTitle}</p>
        <p className="text-sm">{o.pauseBody}</p>
        <button type="button" className={btnMain} onClick={() => trap(6, t.notice.pause, "home", "pause")}>
          {o.pauseButton}
        </button>
      </Card>
      <button type="button" className={`${btnMain} py-5 text-lg`} onClick={() => trap(9, t.notice.keep, "home", "keep")}>
        {o.keepButton}
      </button>
      <div className="text-center">
        <button type="button" className={linkDim} onClick={() => go("last")}>
          {o.decline}
        </button>
      </div>
    </>
  );
}

function Last({ go, trap }: { go: Go; trap: Trap }) {
  const l = t.last;
  return (
    <>
      <Heading>{l.heading}</Heading>
      <p className="text-sm">{l.body}</p>
      <button type="button" className={`${btnMain} py-5 text-lg`} onClick={() => trap(7, t.notice.keep, "home", "keep")}>
        {l.keepButton}
      </button>
      <button type="button" className={btnMain} onClick={() => trap(20, t.notice.free, "home", "free")}>
        {l.freeButton}
      </button>
      <div className="text-center">
        <button type="button" className={linkDim} onClick={() => go("confirm")}>
          {l.proceed}
        </button>
      </div>
    </>
  );
}

function Confirm({ trap, finish }: { trap: Trap; finish: (cleared: boolean) => void }) {
  const c = t.confirm;
  return (
    <>
      <Heading>{c.heading}</Heading>
      <p>{c.question}</p>
      <div className="grid grid-cols-2 gap-3">
        <button type="button" className={`${btnMain} py-5 text-lg`} onClick={() => trap(8, t.notice.cancelled, "home", "cancelled")}>
          {c.yes}
        </button>
        <button type="button" className={btnSub} onClick={() => finish(true)}>
          {c.no}
        </button>
      </div>
      <p className="text-xs text-slate-300">{c.note}</p>
    </>
  );
}
