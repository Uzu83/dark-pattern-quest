import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { QuestPlayer } from "./QuestPlayer";

const btn = (name: string | RegExp) => screen.getByRole("button", { name });
type User = ReturnType<typeof userEvent.setup>;

async function start(questId: "cancel" | "cookie" = "cancel") {
  const user = userEvent.setup();
  render(<QuestPlayer questId={questId} />);
  await user.click(btn("クエストをはじめる"));
  return user;
}

/** 設定 → ご契約 → 解約のお手続き → アンケート省略 → 引き止めの特典の画面 */
async function toOffer(user: User) {
  await user.click(btn("設定"));
  await user.click(btn(/^ご契約・ポイント/));
  await user.click(btn("解約のお手続きへ"));
  await user.click(btn("アンケートを省略して進む"));
}

const leftovers = () =>
  within(screen.getByRole("heading", { name: "問題だったところ" }).closest("section")!).getAllByRole("listitem");

beforeEach(() => window.localStorage.clear());
afterEach(cleanup);

describe("退会せよ: あきらめたときの「問題だったところ」（#14）", () => {
  it("引き止めの割引を受けてあきらめると、未クリアの結果に受けた割引が載る", async () => {
    const user = await start();
    await toOffer(user);
    await user.click(btn("割引を受ける"));
    await user.click(btn("あきらめて結果を見る"));

    expect(screen.getByRole("heading", { name: "未クリア" })).toBeTruthy();
    expect(leftovers()).toHaveLength(1);
    expect(leftovers()[0].textContent).toMatch(/引き止めの割引/);
    expect(screen.getByText("引っかかった（1回）")).toBeTruthy();
  });

  it("複数の引き止めを受けたら、受けた順に重複なく載る", async () => {
    const user = await start();
    await toOffer(user);
    await user.click(btn("割引を受ける")); // ホームへ戻される
    await toOffer(user);
    await user.click(btn("休会する"));
    await toOffer(user);
    await user.click(btn("割引を受ける")); // 同じ割引を二度受けても 1 件
    await user.click(btn("あきらめて結果を見る"));

    const items = leftovers().map((li) => li.textContent);
    expect(items).toHaveLength(2);
    expect(items[0]).toMatch(/引き止めの割引/);
    expect(items[1]).toMatch(/休会/);
  });

  it("何も受けずに、途中であきらめたときは、これまでどおり「問題だったところ」は出ない", async () => {
    const user = await start();
    await user.click(btn("あきらめて結果を見る"));
    expect(screen.getByRole("heading", { name: "未クリア" })).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "問題だったところ" })).toBeNull();
  });

  it("割引を受けても、最後まで解約してクリアすれば「問題だったところ」は出ない", async () => {
    const user = await start();
    await toOffer(user);
    await user.click(btn("割引を受ける"));
    await toOffer(user);
    await user.click(btn("いいえ、お得な特典は要りません"));
    await user.click(btn("それでも解約を進める"));
    await user.click(btn("いいえ"));
    expect(screen.getByRole("heading", { name: "クリア！" })).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "問題だったところ" })).toBeNull();
  });

  it("前回の挑戦で受けた割引は、次の挑戦の「あきらめて結果を見る」に持ち越さない", async () => {
    const user = await start();
    await toOffer(user);
    await user.click(btn("割引を受ける"));
    await user.click(btn("あきらめて結果を見る"));
    expect(leftovers()).toHaveLength(1);
    await user.click(btn("もう一度挑戦する"));
    await user.click(btn("クエストをはじめる"));
    await user.click(btn("あきらめて結果を見る"));
    expect(screen.queryByRole("heading", { name: "問題だったところ" })).toBeNull();
  });

  it("ほかのクエスト（Cookie）は、あきらめても結果が変わらない", async () => {
    const user = await start("cookie");
    await user.click(btn("あきらめて結果を見る"));
    expect(screen.getByRole("heading", { name: "未クリア" })).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "問題だったところ" })).toBeNull();
  });
});
