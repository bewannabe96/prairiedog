"use client";

import { useEffect, useState } from "react";

function formatRelative(timestamp: number): string {
  const now = Math.floor(Date.now() / 1000);
  const diff = now - timestamp;

  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;

  return new Date(timestamp * 1000).toLocaleDateString();
}

export function RelativeTime({ timestamp }: { timestamp: number }) {
  const [text, setText] = useState(() => formatRelative(timestamp));

  useEffect(() => {
    setText(formatRelative(timestamp));
    const interval = setInterval(() => setText(formatRelative(timestamp)), 60000);
    return () => clearInterval(interval);
  }, [timestamp]);

  return (
    <time
      dateTime={new Date(timestamp * 1000).toISOString()}
      title={new Date(timestamp * 1000).toISOString()}
      className="text-sm text-muted-foreground"
    >
      {text}
    </time>
  );
}
