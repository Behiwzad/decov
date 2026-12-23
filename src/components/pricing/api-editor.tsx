"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Token = [text: string, tone?: keyof typeof tones];

const tones = {
  method: "text-brand-300",
  key: "text-violet-300",
  string: "text-success-300",
  number: "text-warning-300",
  dim: "text-neutral-400",
};

const mask = (label: string, confidence: string, end: string): Token[] => [
  ["    { "],
  ['"label"', "key"],
  [": "],
  [`"${label}"`, "string"],
  [", "],
  ['"confidence"', "key"],
  [": "],
  [confidence, "number"],
  [` }${end}`],
];

const REQUEST: Token[][] = [
  [["POST", "method"], [" /api/segment"]],
  [["Content-Type: ", "key"], ["multipart/form-data"]],
  [["image: ", "key"], ["room.jpg", "string"]],
  [[" "]],
];
const RESPONSE: Token[][] = [
  [["// 200 OK", "dim"]],
  [["{"]],
  [["  "], ['"masks"', "key"], [": ["]],
  mask("wall", "0.97", ","),
  mask("floor", "0.95", ""),
  [["  ]"]],
  [["}"]],
];
const LINES = [...REQUEST, ...RESPONSE];
const length = (lines: Token[][]) => lines.flat().reduce((n, [t]) => n + t.length, 0);
const SENT = length(REQUEST);
const TOTAL = length(LINES);

/** Editor mock-up that types the request, waits for the model, then prints the answer. All text keeps its place from the start, so nothing shifts. */
export function ApiEditor() {
  const box = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(TOTAL);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (!box.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const seen = new IntersectionObserver(
      ([e]) => {
        setActive(e.isIntersecting);
        if (e.isIntersecting) setShown(0);
      },
      { threshold: 0.4 },
    );
    seen.observe(box.current);
    return () => seen.disconnect();
  }, []);

  useEffect(() => {
    if (!active) return;
    const done = shown >= TOTAL;
    const wait = done ? 6000 : shown === SENT ? 1400 : shown < SENT ? 38 : 14;
    const t = setTimeout(() => setShown(done ? 0 : shown + 1), wait);
    return () => clearTimeout(t);
  }, [active, shown]);

  const sending = shown === SENT;
  const status = shown < SENT ? "در حال نوشتن درخواست" : sending ? "در حال تشخیص سطوح" : "پاسخ دریافت شد";
  const starts = LINES.map((_, i) => length(LINES.slice(0, i)));
  const current = starts.findLastIndex((s) => s <= shown);

  return (
    <div ref={box} data-theme="dark" className="min-w-0 overflow-hidden rounded-2xl border border-line bg-neutral-950 shadow-lg">
      <div dir="ltr" className="flex h-11 items-center gap-4 border-b border-line bg-surface px-4">
        <span aria-hidden className="flex gap-1.5">
          <i className="size-2.5 rounded-full bg-error-400" />
          <i className="size-2.5 rounded-full bg-warning-300" />
          <i className="size-2.5 rounded-full bg-success-400" />
        </span>
        <span className="flex h-full items-center border-b-2 border-primary px-2 font-mono text-xs text-fg">segment.http</span>
      </div>

      <div aria-hidden className="h-0.5 overflow-hidden">
        <div className={cn("h-full w-1/3 bg-primary transition-opacity", sending ? "animate-sending opacity-100" : "opacity-0")} />
      </div>

      <pre dir="ltr" className="overflow-x-auto py-4 font-mono text-xs leading-6 text-neutral-200">
        <code>
          {LINES.map((line, i) => {
            let at = starts[i];
            return (
              <span key={i} className={cn("flex pe-5 transition-colors", active && i === current && "bg-primary-soft")}>
                <span aria-hidden className="w-11 shrink-0 select-none pe-4 text-end text-neutral-500">
                  {i + 1}
                </span>
                <span>
                  {line.map(([text, tone], j) => {
                    const cut = Math.max(0, Math.min(text.length, shown - at));
                    at += text.length;
                    return (
                      <span key={j} className={tone && tones[tone]}>
                        {text.slice(0, cut)}
                        {cut < text.length && <span className="opacity-0">{text.slice(cut)}</span>}
                      </span>
                    );
                  })}
                </span>
              </span>
            );
          })}
        </code>
      </pre>

      <div className="flex h-9 items-center justify-between border-t border-line bg-surface px-4 text-xs text-muted">
        <span className="flex items-center gap-2">
          <i aria-hidden className={cn("size-2 rounded-full transition-colors", shown > SENT ? "bg-success" : "bg-primary")} />
          {status}
        </span>
        <span dir="ltr" className="font-mono">
          JSON
        </span>
      </div>
    </div>
  );
}
