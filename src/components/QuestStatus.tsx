"use client";

import { messages } from "@/i18n";
import { useProgress } from "@/lib/progress";
import type { QuestId } from "@/lib/quests";

/** ホームのクリア状況。保存は同じブラウザの localStorage だけ */
export function QuestStatus({ questId }: { questId: QuestId }) {
  const m = messages.home;
  const record = useProgress()[questId];
  return record ? (
    <p className="text-sm">
      <span className="font-bold text-emerald-800">✓ {m.cleared}</span>
      <span className="ml-2 text-stone-700">{m.best(record.bestMs, record.bestTraps)}</span>
    </p>
  ) : (
    <p className="text-sm text-stone-700">{m.notCleared}</p>
  );
}
