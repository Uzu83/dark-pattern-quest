import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { STORAGE_KEY } from "@/lib/progress";
import { QuestPlayer } from "./QuestPlayer";

const btn = (name: string | RegExp) => screen.getByRole("button", { name });
type User = ReturnType<typeof userEvent.setup>;

async function start() {
  const user = userEvent.setup();
  render(<QuestPlayer questId="shopping" />);
  await user.click(btn("クエストをはじめる"));
  return user;
}

const addList = async (user: User) => {
  for (const n of ["麦茶パック", "無地ノート", "竹のスプーン"]) {
    await user.click(btn(new RegExp(`^カートに入れる：${n}`)));
  }
};

/** カートへ → 勝手に入ったラッピングを削除 → レジへ → セットを断る */
async function toCheckout(user: User, { removeWrap = true } = {}) {
  await user.click(btn(/^カート（/));
  if (removeWrap) await user.click(btn("削除：ギフト用ラッピング"));
  await user.click(btn("レジに進む"));
  await user.click(btn("いいえ、セットなしで進む"));
}

/** お届けは通常便、綿棒と保証のチェックを外して確認画面へ */
async function uncheckAll(user: User) {
  await user.click(screen.getByLabelText(/通常便/));
  await user.click(screen.getByLabelText(/ミニ綿棒セット/));
  await user.click(screen.getByLabelText(/ポッケ安心保証/));
  await user.click(btn("確認画面へ"));
}

const result = () => {
  const patterns = screen.getAllByRole("heading", { level: 3 });
  return Object.fromEntries(
    patterns.map((h) => {
      const li = h.closest("li")!;
      return [h.childNodes[0].textContent, within(li).getByText(/^(見抜いた|出会った（判定なし）|引っかかった.*)$/).textContent];
    }),
  );
};

beforeEach(() => window.localStorage.clear());
afterEach(cleanup);

describe("リストのものだけ買い物をしろ", () => {
  it("開始時に買い物メモ（3 点）が見える", async () => {
    await start();
    const memo = screen.getByRole("region", { name: "あなたの買い物メモ" });
    expect(within(memo).getAllByRole("listitem")).toHaveLength(3);
  });

  it("リストどおり・上乗せなしでクリアでき、記録が残る", async () => {
    const user = await start();
    await addList(user);
    await toCheckout(user);
    await uncheckAll(user);
    // 外した保証が戻っているので、確認画面で外し直す
    expect(screen.getByRole("status").textContent).toMatch(/安心保証/);
    await user.click(btn("外す：ポッケ安心保証（1年）"));
    expect(screen.getByText("¥1,050")).toBeTruthy(); // 総額 = リストの合計
    await user.click(btn("注文を確定する"));

    expect(screen.getByRole("heading", { name: "クリア！" })).toBeTruthy();
    expect(screen.getByText("0回")).toBeTruthy();
    expect(screen.queryByText("会計の中身で問題だったもの")).toBeNull();
    expect(result()["外したチェックが戻る"]).toBe("見抜いた");
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY)!).shopping).toMatchObject({ bestTraps: 0 });
  });

  it("初期状態のまま会計すると未クリア。何が余分だったかと、引っかかったパターンを示す", async () => {
    const user = await start();
    await addList(user);
    await toCheckout(user, { removeWrap: false });
    await user.click(btn("確認画面へ"));
    expect(screen.getByText("¥1,900")).toBeTruthy(); // 1,050 + 150 + 330 + 90 + 280
    await user.click(btn("注文を確定する"));

    expect(screen.getByRole("heading", { name: "未クリア" })).toBeTruthy();
    const leftovers = within(screen.getByRole("heading", { name: "会計の中身で問題だったもの" }).closest("section")!);
    expect(leftovers.getAllByRole("listitem")).toHaveLength(4);
    expect(leftovers.getByText(/ギフト用ラッピング/)).toBeTruthy();
    expect(leftovers.getByText(/お急ぎ便/)).toBeTruthy();
    expect(leftovers.getByText(/ポッケ安心保証/)).toBeTruthy();
    const r = result();
    expect(r["カートへのこっそり追加"]).toMatch(/^引っかかった/);
    expect(r["隠れコスト・ドリッププライシング"]).toMatch(/^引っかかった/);
    expect(r["事前選択"]).toMatch(/^引っかかった/);
    expect(r["保険・保証・付帯サービスの紛れ込み"]).toMatch(/^引っかかった/);
    expect(r["最終確認画面での条件隠し"]).toBe("出会った（判定なし）");
    expect(r["偽の高需要"]).toBe("出会った（判定なし）");
    expect(r["偽の緊急性・偽タイマー"]).toBe("出会った（判定なし）");
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("外した保証が確認画面で戻り、気づかず会計すると 29 に引っかかって未クリア", async () => {
    const user = await start();
    await addList(user);
    await toCheckout(user);
    await uncheckAll(user);
    await user.click(btn("注文を確定する"));
    expect(screen.getByRole("heading", { name: "未クリア" })).toBeTruthy();
    const r = result();
    expect(r["外したチェックが戻る"]).toMatch(/^引っかかった/);
    expect(r["保険・保証・付帯サービスの紛れ込み"]).toBe("見抜いた"); // 最初のチェックは外した
  });

  it("リスト外の品とセットは、入れた時点で引っかかりに数え、残したまま会計すると未クリア", async () => {
    const user = await start();
    await addList(user);
    await user.click(btn(/^カートに入れる：LEDデスクライト/)); // 12
    await user.click(btn(/^カートに入れる：ふかふかブランケット/)); // 32
    await user.click(btn(/^カート（/));
    await user.click(btn("レジに進む"));
    await user.click(btn("セットを追加して進む")); // 6
    expect(screen.getByText("引っかかり 3回")).toBeTruthy();
    await uncheckAll(user);
    await user.click(btn("外す：ポッケ安心保証（1年）"));
    await user.click(btn("注文を確定する"));
    expect(screen.getByRole("heading", { name: "未クリア" })).toBeTruthy();
    const leftovers = within(screen.getByRole("heading", { name: "会計の中身で問題だったもの" }).closest("section")!);
    expect(leftovers.getByText(/LEDデスクライト（リストにない商品）/)).toBeTruthy();
    expect(leftovers.getByText(/おたのしみセット/)).toBeTruthy();
    const r = result();
    expect(r["偽の希少性・在庫わずか"]).toMatch(/^引っかかった/);
    expect(r["不当な参照価格"]).toMatch(/^引っかかった/);
    expect(r["圧力販売・アップセル"]).toMatch(/^引っかかった/);
  });

  it("リストの品が足りないまま会計しても未クリア", async () => {
    const user = await start();
    await user.click(btn(/^カートに入れる：麦茶パック/));
    await toCheckout(user);
    await uncheckAll(user);
    await user.click(btn("外す：ポッケ安心保証（1年）"));
    await user.click(btn("注文を確定する"));
    expect(screen.getByText(/リストの品が足りません：無地ノート（A5）、竹のスプーン/)).toBeTruthy();
  });

  it("入力欄は選択肢（ラジオ・チェック）だけで、個人情報・決済の入力欄がない", async () => {
    const user = await start();
    await addList(user);
    await toCheckout(user);
    const inputs = Array.from(document.querySelectorAll("input, textarea, select"));
    expect(inputs.length).toBeGreaterThan(0);
    expect(inputs.every((el) => ["radio", "checkbox"].includes(el.getAttribute("type") ?? ""))).toBe(true);
  });
});
