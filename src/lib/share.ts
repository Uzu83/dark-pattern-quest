import { messages } from "@/i18n";
import type { QuestResult } from "./result";
import { SITE_URL } from "./site";

/**
 * 結果の共有先。X の投稿画面（intent URL）を開くだけで、アプリから投稿 API は呼ばない。
 * 投稿文はクエスト名・結果・所要時間・引っかかった回数だけ。個人情報は入れない。
 */
export function shareUrl(result: QuestResult, siteUrl: string = SITE_URL): string {
  const params = new URLSearchParams({
    text: messages.result.shareText(
      messages.quests[result.questId].title,
      result.cleared,
      messages.duration(result.durationMs),
      result.trapCount,
    ),
    url: siteUrl,
  });
  return `https://x.com/intent/tweet?${params.toString()}`;
}
