"use client";

import { useEffect, useState } from "react";

/** 偽のカウントダウン。0 になると、また 5:00 に戻る（偽の緊急性。クエスト共通） */
export function Countdown({ label, className = "" }: { label: string; className?: string }) {
  const [left, setLeft] = useState(300);
  useEffect(() => {
    const id = setInterval(() => setLeft((s) => (s <= 1 ? 300 : s - 1)), 1000);
    return () => clearInterval(id);
  }, []);
  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");
  return (
    <p className={`font-bold ${className}`}>
      {label}{" "}
      <span className="font-mono text-lg">
        {mm}:{ss}
      </span>
    </p>
  );
}
