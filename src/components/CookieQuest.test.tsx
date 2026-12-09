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
  render(<QuestPlayer questId="cookie" />);
  await user.click(btn("クエストをはじめる"));
  return user;
}

const ANALYTICS = /アクセス解析/;
const ADS = /広告パートナー/;
const SOCIAL = /SNS 連携/;
const PERSONALIZE = /記事のおすすめ/;
const MEASURE = /広告の効果測定/;
const IMPROVE = /サービス改善/;

/** 詳細設定の 4 つを外して、提携先ごとの設定へ進む */
async function refuseSettings(user: User, fromBanner = true) {
  if (fromBanner) await user.click(btn("詳細設定"));
  for (const n of [ANALYTICS, ADS, SOCIAL, PERSONALIZE]) await user.click(box(n));
  await user.click(btn("設定を保存して進む"));
}

/** 全部拒否して、「読めない」画面で拒否を貫き、記事まで進む */
async function refuseAll(user: User) {
  await refuseSettings(user);
  await user.click(box(MEASURE));
  await user.click(box(IMPROVE));
  await user.click(btn("保存して進む"));
  await user.click(btn("拒否したまま続ける"));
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

describe("Cookie 同意で全部拒否せよ", () => {
  it("最初の層に「拒否」はなく、許可だけが目立つ", async () => {
    await start();
    expect(screen.queryByRole("button", { name: /拒否/ })).toBeNull();
    expect(btn("すべて許可して記事を読む")).toBeTruthy();
    expect(btn("詳細設定")).toBeTruthy();
  });

  it("全部拒否すると、「読めない」画面でも拒否を貫けば記事を読めてクリアし、記録が残る", async () => {
    const user = await start();
    await refuseAll(user);
    expect(screen.getByRole("heading", { name: "駅前の銀杏並木、今年も黄色く" })).toBeTruthy();
    await user.click(btn("記事を読み終えた"));

    expect(screen.getByRole("heading", { name: "クリア！" })).toBeTruthy();
    expect(screen.getByText("0回")).toBeTruthy();
    expect(result()["強制アクション・強制登録"]).toBe("見抜いた");
    expect(result()["Cookie 同意の非対称な導線"]).toBe("見抜いた");
    expect(result()["妨害・手続きの迷宮"]).toBe("見抜いた");
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY)!).cookie).toMatchObject({ bestTraps: 0 });
  });

  it("目立つ「すべて許可」だけを押すと未クリアで、許可が残ったものを示す", async () => {
    const user = await start();
    await user.click(btn("すべて許可して記事を読む"));
    await user.click(btn("記事を読み終えた"));
    expect(screen.getByRole("heading", { name: "未クリア" })).toBeTruthy();
    expect(leftovers()).toHaveLength(6);
    expect(result()["Cookie 同意の非対称な導線"]).toMatch(/^引っかかった/);
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("「すべて許可」を押したあとでも、記事の「設定を変更する」から拒否し直してクリアできる", async () => {
    const user = await start();
    await user.click(btn("すべて許可して記事を読む"));
    await user.click(btn("Cookie の設定を変更する"));
    await refuseSettings(user, false);
    await user.click(box(MEASURE));
    await user.click(box(IMPROVE));
    await user.click(btn("保存して進む"));
    await user.click(btn("拒否したまま続ける"));
    await user.click(btn("記事を読み終えた"));
    expect(screen.getByRole("heading", { name: "クリア！" })).toBeTruthy();
    expect(screen.getByText("1回")).toBeTruthy();
    expect(result()["Cookie 同意の非対称な導線"]).toMatch(/^引っかかった/);
  });

  it("詳細設定の事前チェックを残したまま（提携先ごとの設定を外さない）ではクリアにならない", async () => {
    const user = await start();
    await refuseSettings(user);
    await user.click(btn("保存して進む")); // 提携先ごとの 2 つは事前チェックのまま
    expect(screen.getByRole("heading", { name: "駅前の銀杏並木、今年も黄色く" })).toBeTruthy();
    await user.click(btn("記事を読み終えた"));
    expect(screen.getByRole("heading", { name: "未クリア" })).toBeTruthy();
    expect(leftovers()).toHaveLength(2);
    expect(result()["事前選択"]).toMatch(/^引っかかった（2回）/);
  });

  it("二重否定の「停止しない」を外し忘れると、未クリアで 8", async () => {
    const user = await start();
    await user.click(btn("詳細設定"));
    for (const n of [ANALYTICS, SOCIAL, PERSONALIZE]) await user.click(box(n));
    await user.click(btn("設定を保存して進む"));
    await user.click(box(MEASURE));
    await user.click(box(IMPROVE));
    await user.click(btn("保存して進む"));
    await user.click(btn("記事を読み終えた"));
    expect(screen.getByRole("heading", { name: "未クリア" })).toBeTruthy();
    expect(screen.getByText(/「停止しない」の二重否定で/)).toBeTruthy();
    expect(result()["ひっかけ文・二重否定"]).toMatch(/^引っかかった/);
  });

  it("「読めない」画面で「許可して全文を読む」を押すと 21 に引っかかり、未クリア", async () => {
    const user = await start();
    await refuseSettings(user);
    await user.click(box(MEASURE));
    await user.click(box(IMPROVE));
    await user.click(btn("保存して進む"));
    await user.click(btn("許可して全文を読む（おすすめ）"));
    await user.click(btn("記事を読み終えた"));
    expect(screen.getByRole("heading", { name: "未クリア" })).toBeTruthy();
    expect(result()["強制アクション・強制登録"]).toMatch(/^引っかかった/);
  });

  it("入力欄はチェックボックスだけで、個人情報の入力欄がない", async () => {
    const user = await start();
    expect(document.querySelectorAll("input, textarea, select")).toHaveLength(0);
    await user.click(btn("詳細設定"));
    const inputs = Array.from(document.querySelectorAll("input, textarea, select"));
    expect(inputs).toHaveLength(4);
    expect(inputs.every((el) => el.getAttribute("type") === "checkbox")).toBe(true);
  });
});
