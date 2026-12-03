import Link from "next/link";
import { messages } from "@/i18n";
import { QUESTS, isReady, type QuestDef } from "@/lib/quests";
import { QuestStatus } from "@/components/QuestStatus";

function QuestCard({ quest }: { quest: QuestDef }) {
  const m = messages.home;
  const q = messages.quests[quest.id];
  return (
    <li className="rounded-lg border border-stone-300 bg-white p-4">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`rounded px-2 py-0.5 text-xs font-bold ${
            quest.required ? "bg-amber-200 text-amber-950" : "bg-stone-200 text-stone-800"
          }`}
        >
          {quest.required ? m.required : m.extra}
        </span>
        <h3 className="text-lg font-bold">{q.title}</h3>
      </div>
      <p className="mt-1 text-sm text-stone-700">{q.service}</p>
      <p className="mt-2 text-sm">{q.summary}</p>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        {isReady(quest) ? (
          <>
            <QuestStatus questId={quest.id} />
            <Link
              href={`/quests/${quest.id}`}
              className="rounded-md bg-stone-900 px-4 py-2 text-sm font-bold text-white hover:bg-stone-700"
            >
              {m.start}
              <span className="sr-only">：{q.title}</span>
            </Link>
          </>
        ) : (
          <span className="rounded bg-stone-100 px-3 py-1 text-sm font-bold text-stone-700">{m.soon}</span>
        )}
      </div>
    </li>
  );
}

export default function Home() {
  const m = messages.home;
  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-2xl font-bold">{messages.app.title}</h1>
        <p className="mt-3">{m.lead}</p>
      </section>
      {[
        { heading: m.requiredHeading, quests: QUESTS.filter((q) => q.required) },
        { heading: m.extraHeading, quests: QUESTS.filter((q) => !q.required) },
      ].map(({ heading, quests }) => (
        <section key={heading} aria-labelledby={`h-${heading}`}>
          <h2 id={`h-${heading}`} className="mb-3 text-xl font-bold">
            {heading}
          </h2>
          <ul className="space-y-3">
            {quests.map((q) => (
              <QuestCard key={q.id} quest={q} />
            ))}
          </ul>
        </section>
      ))}
      <section className="rounded-lg bg-stone-100 p-4 text-sm">
        <h2 className="mb-2 font-bold">{m.noteHeading}</h2>
        <ul className="list-disc space-y-1 pl-5">
          {m.notes.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
