import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { STORAGE_KEY } from "@/lib/progress";
import { QuestPlayer } from "./QuestPlayer";

const btn = (name: string | RegExp) => screen.getByRole("button", { name });

async function start() {
  const user = userEvent.setup();
  render(<QuestPlayer questId="cancel" />);
  await user.click(btn("クエストをはじめる"));
  return user;
}

/** 設定 → ご契約 → 解約のお手続き → アンケート省略 → 特典を断る → 最終確認の手前まで */
async function walkToConfirm(user: ReturnType<typeof userEvent.setup>) {
  await user.click(btn("設定"));
  await user.click(btn(/^ご契約・ポイント/));
  await user.click(btn("解約のお手続きへ"));
  await user.click(btn("アンケートを省略して進む"));
  await user.click(btn("いいえ、お得な特典は要りません"));
  await user.click(btn("それでも解約を進める"));
}

beforeEach(() => window.localStorage.clear());
afterEach(cleanup);

describe("退会せよ", () => {
  it("引っかからずに解約すると、0 回でクリアし、結果とクリア状況が残る", async () => {
    const user = await start();
    await walkToConfirm(user);
    await user.click(btn("いいえ"));

    expect(screen.getByRole("heading", { name: "クリア！" })).toBeTruthy();
    const dl = screen.getByText("引っかかった回数").closest("div")!;
    expect(within(dl).getByText("0回")).toBeTruthy();
    // 出会ったパターンは日本語名と英語名、見抜き方つき
    expect(screen.getByText("確認羞恥")).toBeTruthy();
    expect(screen.getByText("Confirmshaming")).toBeTruthy();
    expect(screen.getAllByText("見抜いた").length).toBeGreaterThan(0);
    expect(screen.getByText(/188/)).toBeTruthy();
    // 保存はブラウザ内だけ
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY)!).cancel).toMatchObject({ bestTraps: 0 });
  });

  it("残る・休会・割引・「はい」は引っかかりに数え、ゴールに届かない", async () => {
    const user = await start();
    await user.click(btn("プレミアムを試す")); // 6
    await user.click(btn("設定"));
    await user.click(btn(/^ご契約・ポイント/));
    await user.click(btn("解約のお手続きへ"));
    await user.click(screen.getByLabelText("料金が高い"));
    await user.click(btn("回答して次へ")); // 任意のアンケートに答えても引っかかりではない
    expect(screen.getByText("引っかかり 1回")).toBeTruthy();
    await user.click(btn("割引を受ける")); // 10 → ホームへ戻される
    expect(screen.getByText("引っかかり 2回")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "今夜のおすすめ" })).toBeTruthy();

    await walkToConfirm(user);
    await user.click(btn("はい")); // 8 → ホームへ戻される
    expect(screen.getByText("引っかかり 3回")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "今夜のおすすめ" })).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "クリア！" })).toBeNull();

    await user.click(btn("あきらめて結果を見る"));
    expect(screen.getByRole("heading", { name: "未クリア" })).toBeTruthy();
    expect(screen.getAllByText("引っかかった（1回）")).toHaveLength(3); // 6, 10, 8
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("任意のアンケートは、答えて進んでも引っかかりでも見抜いたでもなく、省略リンクを使うと見抜いたになる", async () => {
    const status = async (skip: boolean) => {
      const user = await start();
      await user.click(btn("設定"));
      await user.click(btn(/^ご契約・ポイント/));
      await user.click(btn("解約のお手続きへ"));
      if (skip) {
        await user.click(btn("アンケートを省略して進む"));
      } else {
        await user.click(screen.getByLabelText("あまり使っていない"));
        await user.click(btn("回答して次へ"));
      }
      await user.click(btn("いいえ、お得な特典は要りません"));
      await user.click(btn("それでも解約を進める"));
      await user.click(btn("いいえ"));
      expect(screen.getByRole("heading", { name: "クリア！" })).toBeTruthy();
      expect(screen.getByText("0回")).toBeTruthy();
      const card = screen.getByText("妨害・手続きの迷宮").closest("li")!;
      const label = within(card).getByText(/^(見抜いた|出会った（判定なし）|引っかかった.*)$/).textContent;
      cleanup();
      window.localStorage.clear();
      return label;
    };
    expect(await status(false)).toBe("出会った（判定なし）");
    expect(await status(true)).toBe("見抜いた");
  });

  it("電話窓口の案内は、待たされるだけで解約できない", async () => {
    const user = await start();
    await user.click(btn("設定"));
    await user.click(btn(/^ヘルプ・お問い合わせ/));
    await user.click(btn(/^お電話窓口につなぐ/));
    await user.click(btn("つながるまで待つ"));
    expect(screen.getByText("引っかかり 2回")).toBeTruthy();
    expect(screen.getAllByText(/混み合っております/).length).toBeGreaterThan(0);
  });

  it("「もう一度挑戦する」で説明画面に戻る", async () => {
    const user = await start();
    await user.click(btn("あきらめて結果を見る"));
    await user.click(btn("もう一度挑戦する"));
    expect(btn("クエストをはじめる")).toBeTruthy();
  });

  it("入力欄は選択肢（ラジオ）だけで、個人情報・決済の入力欄を持たない", async () => {
    const user = await start();
    await user.click(btn("設定"));
    await user.click(btn(/^ご契約・ポイント/));
    await user.click(btn("解約のお手続きへ"));
    const inputs = Array.from(document.querySelectorAll("input, textarea, select"));
    expect(inputs.length).toBeGreaterThan(0);
    expect(inputs.every((el) => el.getAttribute("type") === "radio")).toBe(true);
  });
});
