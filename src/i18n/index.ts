import { ja, type Messages } from "./ja";

export type { Messages };

/**
 * 画面の文言。いまは日本語のみ。
 * 英語を足すときは en.ts（Messages と同じ形）を作り、ここで切り替える。
 */
export const messages: Messages = ja;
