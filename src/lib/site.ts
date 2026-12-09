/**
 * アプリの URL。共有の投稿文と OGP に使う。
 * 本番の URL が変わったら、Vercel の環境変数 NEXT_PUBLIC_APP_URL で差し替える（コードの変更は不要）。
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_APP_URL ?? "https://dark-pattern-quest.vercel.app").replace(/\/+$/, "");
