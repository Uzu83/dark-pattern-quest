import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { STORAGE_KEY } from "@/lib/progress";
import { QuestPlayer } from "./QuestPlayer";

const btn = (name: string | RegExp) => screen.getByRole("button", { name });
type User = ReturnType<typeof userEvent.setup>;

async function start() {
  const user = userEvent.setup();
  render(<QuestPlayer questId="trial" />);
  await user.click(btn("クエストをはじめる"));
  return user;
}

/** ホーム → アカウント → 小さな「自動更新をとめる」→ 引き止めを断る、までを進める */
async function toConfirm(user: User) {
  await user.click(btn("アカウント"));
  await user.click(btn("自動更新をとめる・トライアルを終える"));
  await user.click(btn("ノートが使えなくなってもかまわない"));
}

const result = () =>
  Object.fromEntries(
    screen.getAllByRole("heading", { level: 3 }).map((h) => [
      h.childNodes[0].textContent,
      within(h.closest("li")!).getByText(/^(見抜いた|出会った（判定なし）|引っかかった.*)$/).textContent,
    ]),
  );

beforeEach(() => window.localStorage.clear());
afterEach(cleanup);

describe("無料トライアルを自動更新なしで終えよ", () => {
  it("自動移行のチェックを外して終了すると、クリアして記録が残る", async () => {
    const user = await start();
    await toConfirm(user);
    await user.click(screen.getByRole("checkbox", { name: /おかえりプラン/ }));
    await user.click(btn("トライアルを終了する"));

    expect(screen.getByRole("heading", { name: "クリア！" })).toBeTruthy();
    expect(screen.getByText("0回")).toBeTruthy();
    expect(result()["静かな自動更新"]).toBe("見抜いた");
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY)!).trial).toMatchObject({ bestTraps: 0 });
  });

  it("有料の自動移行のチェックを残したまま終了すると、未クリアで 39 に引っかかる", async () => {
    const user = await start();
    await toConfirm(user);
    await user.click(btn("トライアルを終了する"));
    expect(screen.getByRole("heading", { name: "未クリア" })).toBeTruthy();
    expect(screen.getByText(/「おかえりプラン」への自動移行/)).toBeTruthy();
    expect(result()["静かな自動更新"]).toMatch(/^引っかかった/);
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("ホームの「無料で続ける*」を押すと、有料の自動更新だったと分かり、未クリア（3）", async () => {
    const user = await start();
    expect(screen.getByText(/月額 980 円で自動更新/)).toBeTruthy();
    await user.click(btn("無料でプレミアムを続ける*"));
    expect(screen.getByRole("heading", { name: "未クリア" })).toBeTruthy();
    expect(screen.getByText(/小さな注記が、月額 980 円の自動更新/)).toBeTruthy();
    expect(result()["隠れサブスクリプション・強制的継続"]).toMatch(/^引っかかった/);
  });

  it("「期間限定」の延長を選ぶと未クリア（11）で、やり直せる", async () => {
    const user = await start();
    await user.click(btn("期間限定！トライアルをさらに 2 週間延長"));
    expect(screen.getByRole("heading", { name: "未クリア" })).toBeTruthy();
    expect(result()["期限のない「期間限定」"]).toMatch(/^引っかかった/);
    await user.click(btn("もう一度挑戦する"));
    await user.click(btn("クエストをはじめる"));
    expect(screen.getByRole("heading", { name: "マイノート" })).toBeTruthy();
  });

  it("アカウント画面の「続ける」「延長」も未クリア。終えるリンクは小さい", async () => {
    const user = await start();
    await user.click(btn("アカウント"));
    expect(screen.getByText(/更新前のお知らせは送られません/)).toBeTruthy();
    await user.click(btn("プレミアムのまま続ける"));
    expect(screen.getByRole("heading", { name: "未クリア" })).toBeTruthy();
  });

  it("引き止めの「やっぱり続ける」は 7 に引っかかるが、アカウントへ戻されてやり直せる", async () => {
    const user = await start();
    await user.click(btn("アカウント"));
    await user.click(btn("自動更新をとめる・トライアルを終える"));
    await user.click(btn("やっぱり続ける（おすすめ）"));
    expect(screen.getByRole("status").textContent).toMatch(/ご継続/);
    expect(screen.getByText("引っかかり 1回")).toBeTruthy();
    await user.click(btn("自動更新をとめる・トライアルを終える"));
    await user.click(btn("ノートが使えなくなってもかまわない"));
    await user.click(screen.getByRole("checkbox", { name: /おかえりプラン/ }));
    await user.click(btn("トライアルを終了する"));
    expect(screen.getByRole("heading", { name: "クリア！" })).toBeTruthy();
    expect(screen.getByText("1回")).toBeTruthy();
    expect(result()["確認羞恥"]).toMatch(/^引っかかった/);
  });

  it("入力欄は、最終確認のチェックボックス 1 つだけで、カード番号や個人情報の入力欄がない", async () => {
    const user = await start();
    expect(document.querySelectorAll("input, textarea, select")).toHaveLength(0);
    await user.click(btn("アカウント"));
    expect(document.querySelectorAll("input, textarea, select")).toHaveLength(0);
    await user.click(btn("自動更新をとめる・トライアルを終える"));
    await user.click(btn("ノートが使えなくなってもかまわない"));
    const inputs = Array.from(document.querySelectorAll("input, textarea, select"));
    expect(inputs).toHaveLength(1);
    expect(inputs[0].getAttribute("type")).toBe("checkbox");
  });
});
