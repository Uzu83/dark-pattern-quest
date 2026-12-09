import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { STORAGE_KEY } from "@/lib/progress";
import { QuestPlayer } from "./QuestPlayer";

const btn = (name: string | RegExp) => screen.getByRole("button", { name });
const box = (name: RegExp) => screen.getByRole("checkbox", { name });
type User = ReturnType<typeof userEvent.setup>;

async function start() {
  const user = userEvent.setup();
  render(<QuestPlayer questId="newsletter" />);
  await user.click(btn("クエストをはじめる"));
  return user;
}

const NEWS = /おすすめ情報をメール/;
const PARTNER = /提携先/;
const WEEKLY = /週刊ダイジェスト/;
const PUBLIC = /ほかの会員に公開/;
const EXTRA = /追加情報/;

/** 配信と余分な同意を外す（二重否定の「配信を希望しない」は残す）。メールを断るので引き止めの画面を挟む */
async function declineAll(user: User) {
  await user.click(btn("同意の内容を個別に選ぶ"));
  await user.click(box(NEWS));
  await user.click(box(PARTNER));
  await user.click(btn("次へ"));
  await user.click(btn("それでも受け取らない"));
  await user.click(box(PUBLIC));
  await user.click(box(EXTRA));
  await user.click(btn("確認画面へ"));
}

const result = () =>
  Object.fromEntries(
    screen.getAllByRole("heading", { level: 3 }).map((h) => [
      h.childNodes[0].textContent,
      within(h.closest("li")!).getByText(/^(見抜いた|出会った（判定なし）|引っかかった.*)$/).textContent,
    ]),
  );

const leftovers = () =>
  within(screen.getByRole("heading", { name: "会計の中身で問題だったもの" }).closest("section")!).getAllByRole("listitem");

beforeEach(() => window.localStorage.clear());
afterEach(cleanup);

describe("メルマガに登録せずに会員登録しろ", () => {
  it("配信と余分な同意を外し、戻った提携先を外し直して完了するとクリアし、記録が残る", async () => {
    const user = await start();
    await declineAll(user);
    // 外した提携先の同意が戻っているので、確認画面で外し直す
    expect(screen.getByRole("status").textContent).toMatch(/提携先/);
    expect((box(PARTNER) as HTMLInputElement).checked).toBe(true);
    await user.click(box(PARTNER));
    await user.click(btn("会員登録を完了する"));

    expect(screen.getByRole("heading", { name: "クリア！" })).toBeTruthy();
    // 引き止め画面（7・20）は断ったので、引っかかりは 0 回
    expect(screen.getByText("0回")).toBeTruthy();
    const r = result();
    expect(r["外したチェックが戻る"]).toBe("見抜いた");
    expect(r["確認羞恥"]).toBe("見抜いた");
    expect(r["執拗な繰り返し"]).toBe("見抜いた");
    expect(r["視覚的干渉"]).toBe("見抜いた");
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY)!).newsletter).toMatchObject({ bestTraps: 0 });
  });

  it("目立つ「すべてに同意して登録する」を押すと 9 に引っかかる。確認画面で外し直せばクリアできる", async () => {
    const user = await start();
    await user.click(btn("すべてに同意して登録する"));
    expect(screen.getByText("引っかかり 1回")).toBeTruthy();
    for (const n of [NEWS, PARTNER, PUBLIC, EXTRA]) await user.click(box(n));
    await user.click(btn("会員登録を完了する"));
    expect(screen.getByRole("heading", { name: "クリア！" })).toBeTruthy();
    expect(screen.getByText("1回")).toBeTruthy();
    expect(result()["視覚的干渉"]).toMatch(/^引っかかった/);
    // 確認画面に出た事前選択・二重否定・個人情報の同意も、結果に載る
    for (const name of ["事前選択", "ひっかけ文・二重否定", "過剰な個人情報の取得"]) expect(result()[name]).toBeTruthy();
  });

  it("事前チェックのまま完了すると未クリア。何が残っていたかと、引っかかったパターンを示す", async () => {
    const user = await start();
    await user.click(btn("同意の内容を個別に選ぶ"));
    await user.click(btn("次へ"));
    await user.click(btn("確認画面へ"));
    await user.click(btn("会員登録を完了する"));

    expect(screen.getByRole("heading", { name: "未クリア" })).toBeTruthy();
    expect(leftovers()).toHaveLength(4);
    expect(screen.getByText(/おすすめ情報メール/)).toBeTruthy();
    const r = result();
    expect(r["事前選択"]).toMatch(/^引っかかった（2回）/);
    expect(r["過剰な個人情報の取得"]).toMatch(/^引っかかった（2回）/);
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("全部のチェックを外すと、二重否定のせいで週刊ダイジェストが配信されて未クリア（8）", async () => {
    const user = await start();
    await declineAll(user);
    await user.click(box(PARTNER));
    await user.click(box(WEEKLY)); // 「配信を希望しない」まで外してしまう
    await user.click(btn("会員登録を完了する"));
    expect(screen.getByRole("heading", { name: "未クリア" })).toBeTruthy();
    expect(leftovers()).toHaveLength(1);
    expect(screen.getByText(/週刊ダイジェストが配信される設定/)).toBeTruthy();
    expect(result()["ひっかけ文・二重否定"]).toMatch(/^引っかかった/);
  });

  it("外した提携先の同意が戻ったまま完了すると、未クリアで 29 に引っかかる", async () => {
    const user = await start();
    await declineAll(user);
    await user.click(btn("会員登録を完了する"));
    expect(screen.getByRole("heading", { name: "未クリア" })).toBeTruthy();
    expect(screen.getByText(/外しても戻された/)).toBeTruthy();
    expect(result()["外したチェックが戻る"]).toMatch(/^引っかかった/);
  });

  it("引き止めの「配信をオンにする」「ダイジェストだけ」に応じると、引っかかりに数え、設定画面へ戻される", async () => {
    const user = await start();
    await user.click(btn("同意の内容を個別に選ぶ"));
    await user.click(box(NEWS));
    await user.click(btn("次へ"));
    await user.click(btn("配信をオンにする（おすすめ）")); // 7
    expect(screen.getByRole("heading", { name: "お知らせの設定" })).toBeTruthy();
    expect((box(NEWS) as HTMLInputElement).checked).toBe(true);
    await user.click(box(NEWS));
    await user.click(btn("次へ"));
    await user.click(btn("週1回のダイジェストだけ受け取る")); // 20
    expect(screen.getByText("引っかかり 2回")).toBeTruthy();
    expect((box(WEEKLY) as HTMLInputElement).checked).toBe(false);
  });

  it("入力欄はチェックボックスだけで、名前・メール・住所などの入力欄がない", async () => {
    const user = await start();
    expect(document.querySelectorAll("input, textarea, select")).toHaveLength(0);
    await user.click(btn("同意の内容を個別に選ぶ"));
    await user.click(btn("次へ"));
    await user.click(btn("確認画面へ"));
    const inputs = Array.from(document.querySelectorAll("input, textarea, select"));
    expect(inputs).toHaveLength(5);
    expect(inputs.every((el) => el.getAttribute("type") === "checkbox")).toBe(true);
  });
});
