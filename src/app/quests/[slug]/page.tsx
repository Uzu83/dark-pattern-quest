import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { messages } from "@/i18n";
import { QUESTS, getQuest, isReady } from "@/lib/quests";
import { QuestPlayer } from "@/components/QuestPlayer";

export function generateStaticParams() {
  return QUESTS.filter(isReady).map((q) => ({ slug: q.id }));
}

export async function generateMetadata({ params }: PageProps<"/quests/[slug]">): Promise<Metadata> {
  const quest = getQuest((await params).slug);
  return quest ? { title: messages.quests[quest.id].title } : {};
}

export default async function QuestPage({ params }: PageProps<"/quests/[slug]">) {
  const quest = getQuest((await params).slug);
  if (!quest || !isReady(quest)) notFound();
  return <QuestPlayer questId={quest.id} />;
}
