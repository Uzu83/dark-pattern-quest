import type { PatternId } from "@/lib/patterns";
import type { QuestId } from "@/lib/quests";
import { cancelJa } from "@/quests/cancel/messages.ja";
import { cookieJa } from "@/quests/cookie/messages.ja";
import { newsletterJa } from "@/quests/newsletter/messages.ja";
import { shoppingJa } from "@/quests/shopping/messages.ja";
import { trialJa } from "@/quests/trial/messages.ja";

const duration = (ms: number) => {
  const total = Math.round(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return m > 0 ? `${m}分${s}秒` : `${s}秒`;
};

/** 日本語の文言辞書。英語を足すときは同じ形の en.ts を作り、index.ts で切り替える */
export const ja = {
  app: {
    title: "ダークパターン・クエスト",
    titleEn: "Dark Pattern Quest",
    description:
      "架空のサービスの偽物の画面で、だます仕掛け（ダークパターン）に引っかからずにゴールを目指す体験アプリです。",
    skipToMain: "本文へ移動",
    footer: "教育目的のパロディです。実在の企業・サービスとは関係ありません。",
  },
  home: {
    lead: "ゴールは「解約する」「リストの物だけ買う」といった、ふつうのこと。ただし画面は、あなたを迷わせるように作ってあります。どこで引っかかったかを、最後にパターン名つきで振り返れます。",
    requiredHeading: "必須クエスト",
    extraHeading: "追加クエスト",
    required: "必須",
    extra: "追加",
    soon: "準備中",
    start: "はじめる",
    retry: "もう一度",
    cleared: "クリア済み",
    notCleared: "未クリア",
    best: (ms: number, traps: number) => `ベスト ${duration(ms)}・引っかかり最少 ${traps}回`,
    noteHeading: "このアプリについて",
    notes: [
      "画面はすべて架空のサービスです。実在の企業・商品・ロゴとは関係ありません。",
      "入力欄はなく、サーバーへ何も送信しません。クリア状況は、このブラウザの中にだけ保存します。",
      "本物のトラブルは、お住まいの消費生活センターか、消費者ホットライン188（局番なし）へ。",
    ],
  },
  quest: {
    goal: "ゴール",
    fictionNote: "この画面はすべて架空のサービスです。何も送信されません。",
    begin: "クエストをはじめる",
    backHome: "ホームへ戻る",
    elapsed: "経過時間",
    traps: (n: number) => `引っかかり ${n}回`,
    giveUp: "あきらめて結果を見る",
    playingLabel: "クエストの画面",
    notFound: "このクエストは見つかりません。",
  },
  result: {
    clearedTitle: "クリア！",
    failedTitle: "未クリア",
    clearedLead: "ゴールにたどり着きました。",
    failedLead: "ゴールには届きませんでした。",
    time: "所要時間",
    trapCount: "引っかかった回数",
    trapUnit: (n: number) => `${n}回`,
    patternsHeading: "出会ったパターン",
    fell: (n: number) => `引っかかった（${n}回）`,
    passed: "見抜いた",
    seen: "出会った（判定なし）",
    leftoversHeading: "問題だったところ",
    hotline:
      "本物のトラブルは、お住まいの消費生活センターか、消費者ホットライン188（局番なし）へ相談してください。",
    share: "X で共有",
    shareNote: "（X の投稿画面が新しいタブで開きます）",
    shareText: (title: string, cleared: boolean, time: string, traps: number) =>
      `「${title}」${cleared ? "クリア！" : "未クリア…"} 所要時間 ${time}、引っかかり ${traps}回 #ダークパターンクエスト`,
    retry: "もう一度挑戦する",
    home: "ホームへ",
  },
  duration,
  /** パターンごとの見抜き方（短く） */
  patterns: {
    1: { tip: "会計の直前に、カートの行を一行ずつ見る。覚えていない行は外す。" },
    2: { tip: "最初に見た値段を覚え、最終確認の総額と突き合わせる。総額が出るまで「買う」を押さない。" },
    3: { tip: "「無料」「お試し」の近くに、更新日と金額があるか探す。小さな注記（*）ほど先に読む。" },
    5: { tip: "チェック済みや選択済みの欄はすべて疑う。付けるかどうかは自分で決める。" },
    6: { tip: "「今だけお得」でも、目的にないものは断ってよい。契約や合計が増えていないかだけを見る。" },
    7: { tip: "断るボタンの文が感情的なら警戒する。中身はただの「いいえ」だと割り切る。" },
    8: { tip: "「ない」「中止」「取り消す」が重なったら、一度声に出して読む。急ぐときほど立ち止まる。" },
    9: { tip: "いちばん目立つボタンは、相手が押させたい側だと疑う。薄い文字や小さなリンクも探す。" },
    10: { tip: "再読み込みで時間が戻るなら偽物の可能性が高い。焦らされたら、いったん画面を離れる。" },
    11: { tip: "終わる日時が書かれていない「今だけ」は、急ぐ理由にならない。" },
    12: { tip: "すべての商品に同じ文が出ていないか見る。在庫表示だけで判断せず、本当に今買う必要があるかを考える。" },
    13: { tip: "どの商品を開いても同じ文なら、個人の在庫状況ではない。売れている数だけで決めない。" },
    14: { tip: "「いま○人が見ています」だけで急がない。同じ通知が繰り返されないかも見る。" },
    17: { tip: "入る前に「サービス名 解約」で手順を調べる。入会と同じ経路で出られないなら記録を残す。" },
    18: { tip: "手順・日時・待ち時間を記録する。表示どおりにできないときは消費生活センター（188）へ。" },
    19: { tip: "入会より手順が明らかに長いなら設計を疑う。アンケートは必須でないことが多い。" },
    20: { tip: "「あとで」は解決にならない。同じ依頼が繰り返されても、断り続ければ先に進める。" },
    21: { tip: "今の目的に本当に必要か分ける。拒否しても読めることは多い。「読めない」と出ても、拒否を貫いてみる。" },
    24: { tip: "今の手続きに必須の項目だけ出す。任意の項目と公開設定は、初期値を疑う。" },
    28: { tip: "最初の層に「すべて拒否」があるか見る。無ければ「設定」を探し、項目を一つずつオフにする。許可だけが目立つなら、地味な操作を探す。" },
    39: { tip: "登録時に更新日をカレンダーへ入れる。更新前の通知が来ないなら、期間が終わる前に自分から止める。" },
    29: { tip: "確定の直前に、すべてのチェックと細かいリンクを見直す。外したはずの項目が戻っていたら、もう一度外す。" },
    32: { tip: "「割引後」ではなく、今払う総額だけを見る。通常価格の根拠がなければ、割引率は参考にしない。" },
    33: { tip: "「注文を確定する」の前に、総額と内訳を読む。リストの品の合計と合っているか確かめる。" },
    34: { tip: "保険・保証・付帯は、初期オフが原則。リストになければ外す。断ったあとの再提案も断ってよい。" },
    38: { tip: "サイト内検索やヘルプで「解約」を直接探す。似た名前の設定が複数あれば、全部確認する。" },
  } satisfies Record<PatternId, { tip: string }>,
  quests: {
    cancel: cancelJa,
    shopping: shoppingJa,
    newsletter: newsletterJa,
    cookie: cookieJa,
    trial: trialJa,
  } satisfies Record<QuestId, QuestSummary>,
};

type QuestSummary = { title: string; service: string; summary: string; goal: string };

export type Messages = typeof ja;
