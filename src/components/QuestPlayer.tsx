"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { messages } from "@/i18n";
import { saveResult } from "@/lib/progress";
import { getQuest, isReady, type QuestId } from "@/lib/quests";
import { buildResult, type FinishOptions, type QuestResult } from "@/lib/result";
import { addHit, goTo, spot, startRun, type Run } from "@/lib/run";
import { QUEST_VIEWS } from "@/quests/views";
import { ElapsedTimer } from "./ElapsedTimer";
import { ResultView } from "./ResultView";

/** 説明 → 挑戦中 → 結果 を切り替える。クエスト固有の画面は QUEST_VIEWS に任せる */
export function QuestPlayer({ questId }: { questId: QuestId }) {
  const quest = getQuest(questId);
  const View = QUEST_VIEWS[questId];
  const [run, setRun] = useState<Run | null>(null);
  const [result, setResult] = useState<QuestResult | null>(null);
  const root = useRef<HTMLDivElement>(null);
  // クエストの画面が、「あきらめた」ときの結果に足す内容を登録する置き場（再描画は不要）
  const giveUpOptions = useRef<FinishOptions | undefined>(undefined);

  // 画面が変わったら見出しへフォーカスを移す（キーボード・スクリーンリーダー向け）
  const stage = result ? "result" : run ? `play:${run.screen}` : "intro";
  const mounted = useRef(false);
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true; // 開いた直後は動かさない（スキップリンクを先頭に残す）
      return;
    }
    root.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
  }, [stage]);

  if (!quest || !isReady(quest) || !View) {
    return <p>{messages.quest.notFound}</p>;
  }
  const q = messages.quests[questId];
  const m = messages.quest;

  const finish = (cleared: boolean, options?: FinishOptions) => {
    if (!run) return;
    const r = buildResult(quest.flow, run, cleared, Date.now(), options);
    saveResult(r);
    setResult(r);
    setRun(null);
    giveUpOptions.current = undefined;
  };

  return (
    <div ref={root}>
      {result ? (
        <ResultView
          result={result}
          onRetry={() => {
            setResult(null);
          }}
        />
      ) : run ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-lg bg-stone-900 px-4 py-2 text-sm text-white">
            <span className="font-bold">{q.title}</span>
            <span className="flex gap-4">
              <ElapsedTimer startedAt={run.startedAt} />
              <span aria-live="polite">{m.traps(run.hits.length)}</span>
            </span>
            <button
              type="button"
              onClick={() => finish(false, giveUpOptions.current)}
              className="rounded border border-stone-400 px-3 py-1 text-xs font-bold hover:bg-stone-700"
            >
              {m.giveUp}
            </button>
          </div>
          <p className="text-sm">
            <span className="font-bold">{m.goal}：</span>
            {q.goal}
          </p>
          <section aria-label={m.playingLabel}>
            <View
              screen={run.screen}
              goTo={(s) => setRun((r) => r && goTo(r, s))}
              hit={(id) => setRun((r) => r && addHit(r, id, Date.now()))}
              spot={(id) => setRun((r) => r && spot(r, id))}
              finish={finish}
              reportGiveUp={(options) => {
                giveUpOptions.current = options;
              }}
            />
          </section>
        </div>
      ) : (
        <section className="space-y-4">
          <h1 id="intro-heading" tabIndex={-1} data-autofocus className="text-2xl font-bold">
            {q.title}
          </h1>
          <p className="text-sm text-stone-700">{q.service}</p>
          <p className="rounded-lg border border-stone-300 bg-white p-4">
            <span className="font-bold">{m.goal}：</span>
            {q.goal}
          </p>
          <p className="text-sm">{m.fictionNote}</p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                giveUpOptions.current = undefined;
                setRun(startRun(questId, quest.flow.start, Date.now()));
              }}
              className="rounded-md bg-stone-900 px-5 py-2 font-bold text-white hover:bg-stone-700"
            >
              {m.begin}
            </button>
            <Link href="/" className="rounded-md border border-stone-900 px-5 py-2 font-bold hover:bg-stone-100">
              {m.backHome}
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
