"use client";

import { useEffect, useState } from "react";
import { messages } from "@/i18n";

export function ElapsedTimer({ startedAt }: { startedAt: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span>
      {messages.quest.elapsed} <time>{messages.duration(now - startedAt)}</time>
    </span>
  );
}
