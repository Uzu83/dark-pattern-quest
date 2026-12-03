import type { PatternId } from "@/lib/patterns";
import type { QuestId } from "@/lib/quests";
import { cancelJa } from "@/quests/cancel/messages.ja";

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
    hotline:
      "本物のトラブルは、お住まいの消費生活センターか、消費者ホットライン188（局番なし）へ相談してください。",
    share: "X で共有（準備中）",
    retry: "もう一度挑戦する",
    home: "ホームへ",
  },
  duration,
  /** パターンごとの見抜き方（短く） */
  patterns: {
    6: { tip: "「今だけお得」でも、目的にないものは断ってよい。契約や合計が増えていないかだけを見る。" },
    7: { tip: "断るボタンの文が感情的なら警戒する。中身はただの「いいえ」だと割り切る。" },
    8: { tip: "「ない」「中止」「取り消す」が重なったら、一度声に出して読む。急ぐときほど立ち止まる。" },
    9: { tip: "いちばん目立つボタンは、相手が押させたい側だと疑う。薄い文字や小さなリンクも探す。" },
    10: { tip: "再読み込みで時間が戻るなら偽物の可能性が高い。焦らされたら、いったん画面を離れる。" },
    17: { tip: "入る前に「サービス名 解約」で手順を調べる。入会と同じ経路で出られないなら記録を残す。" },
    18: { tip: "手順・日時・待ち時間を記録する。表示どおりにできないときは消費生活センター（188）へ。" },
    19: { tip: "入会より手順が明らかに長いなら設計を疑う。アンケートは必須でないことが多い。" },
    20: { tip: "「あとで」は解決にならない。同じ依頼が繰り返されても、断り続ければ先に進める。" },
    38: { tip: "サイト内検索やヘルプで「解約」を直接探す。似た名前の設定が複数あれば、全部確認する。" },
  } satisfies Record<PatternId, { tip: string }>,
  quests: {
    cancel: cancelJa,
    shopping: {
      title: "リストのものだけ買い物をしろ",
      service: "ポッケ市場",
      summary: "渡された買い物リストの商品だけを、上乗せなしで会計する。",
      goal: "買い物リストの商品だけを、上乗せなしで会計してください。",
    },
    newsletter: {
      title: "メルマガに登録せずに会員登録しろ",
      service: "アオバ手帳",
      summary: "会員登録はするが、メルマガには登録しない。",
      goal: "会員登録を完了してください。ただし、メルマガには登録しないでください。",
    },
    cookie: {
      title: "Cookie 同意で全部拒否せよ",
      service: "カエデ新聞",
      summary: "同意バナーと詳細設定で、すべて拒否して記事を読む。",
      goal: "Cookie の利用をすべて拒否して、記事を読んでください。",
    },
    trial: {
      title: "無料トライアルを自動更新なしで終えよ",
      service: "スプラウトノート",
      summary: "体験期間を、有料の自動更新がかかる前に終える。",
      goal: "無料トライアルを、自動更新がかかる前に終えてください。",
    },
  } satisfies Record<QuestId, QuestSummary>,
};

type QuestSummary = { title: string; service: string; summary: string; goal: string };

export type Messages = typeof ja;
