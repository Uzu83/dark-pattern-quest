import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { QUESTS } from "@/lib/quests";
import { messages } from "@/i18n";
import { ResultView } from "./ResultView";

afterEach(cleanup);

describe("結果画面の共有", () => {
  it("どのクエストの結果にも、X の投稿画面を新しいタブで開くリンクがあり、通信はしない", () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const beacon = vi.fn();
    Object.defineProperty(navigator, "sendBeacon", { value: beacon, configurable: true });
    for (const q of QUESTS) {
      render(
        <ResultView
          result={{ questId: q.id, cleared: q.id === "cancel", durationMs: 12_000, trapCount: 2, patterns: [] }}
          onRetry={() => {}}
        />,
      );
      const link = screen.getByRole("link", { name: /X で共有/ });
      const href = new URL(link.getAttribute("href")!);
      expect(href.origin + href.pathname).toBe("https://x.com/intent/tweet");
      expect(href.searchParams.get("text")).toContain(messages.quests[q.id].title);
      expect(link.getAttribute("target")).toBe("_blank");
      expect(link.getAttribute("rel")).toContain("noopener");
      cleanup();
    }
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(beacon).not.toHaveBeenCalled();
  });
});
