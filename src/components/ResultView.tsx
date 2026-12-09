import Link from "next/link";
import { messages } from "@/i18n";
import { PATTERNS } from "@/lib/patterns";
import type { QuestResult } from "@/lib/result";
import { shareUrl } from "@/lib/share";

const BADGE = {
  fell: "bg-red-100 text-red-900",
  passed: "bg-emerald-100 text-emerald-900",
  seen: "bg-stone-200 text-stone-800",
} as const;

/** 共通の結果画面。どのクエストでも同じ QuestResult を渡す */
export function ResultView({ result, onRetry }: { result: QuestResult; onRetry: () => void }) {
  const m = messages.result;
  const quest = messages.quests[result.questId];
  return (
    <section aria-labelledby="result-heading" className="space-y-6">
      <div>
        <p className="text-sm text-stone-700">{quest.title}</p>
        <h1
          id="result-heading"
          tabIndex={-1}
          data-autofocus
          className={`text-3xl font-bold ${result.cleared ? "text-emerald-800" : "text-stone-800"}`}
        >
          {result.cleared ? m.clearedTitle : m.failedTitle}
        </h1>
        <p className="mt-1">{result.cleared ? m.clearedLead : m.failedLead}</p>
      </div>

      <dl className="grid grid-cols-2 gap-3">
        <div className="rounded-lg border border-stone-300 bg-white p-4">
          <dt className="text-sm text-stone-700">{m.time}</dt>
          <dd className="text-2xl font-bold">{messages.duration(result.durationMs)}</dd>
        </div>
        <div className="rounded-lg border border-stone-300 bg-white p-4">
          <dt className="text-sm text-stone-700">{m.trapCount}</dt>
          <dd className="text-2xl font-bold">{m.trapUnit(result.trapCount)}</dd>
        </div>
      </dl>

      {result.leftovers && (
        <section aria-labelledby="leftovers-heading" className="rounded-lg border border-red-300 bg-white p-4">
          <h2 id="leftovers-heading" className="mb-2 text-xl font-bold">
            {m.leftoversHeading}
          </h2>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {result.leftovers.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="patterns-heading">
        <h2 id="patterns-heading" className="mb-3 text-xl font-bold">
          {m.patternsHeading}
        </h2>
        <ul className="space-y-3">
          {result.patterns.map((p) => {
            const name = PATTERNS[p.id].name;
            return (
              <li key={p.id} className="rounded-lg border border-stone-300 bg-white p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-bold">
                    {name.ja}
                    <span className="ml-2 text-sm font-normal text-stone-700" lang="en">
                      {name.en}
                    </span>
                  </h3>
                  <span className={`rounded px-2 py-0.5 text-xs font-bold ${BADGE[p.status]}`}>
                    {p.status === "fell" ? m.fell(p.count) : p.status === "passed" ? m.passed : m.seen}
                  </span>
                </div>
                <p className="mt-2 text-sm">{messages.patterns[p.id].tip}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <p className="rounded-lg bg-stone-100 p-4 text-sm">{m.hotline}</p>

      <div className="flex flex-wrap gap-3">
        {/* 投稿はしない。X の投稿画面（intent URL）を開くだけ */}
        <a
          href={shareUrl(result)}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-md border border-stone-900 px-4 py-2 text-sm font-bold hover:bg-stone-100"
        >
          {m.share}
          <span className="sr-only">{m.shareNote}</span>
        </a>
        <button type="button" onClick={onRetry} className="rounded-md bg-stone-900 px-4 py-2 text-sm font-bold text-white hover:bg-stone-700">
          {m.retry}
        </button>
        <Link href="/" className="rounded-md border border-stone-900 px-4 py-2 text-sm font-bold hover:bg-stone-100">
          {m.home}
        </Link>
      </div>
    </section>
  );
}
