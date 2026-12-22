"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { useToast } from "./toast-provider";

export function CopyButton({ text, label = "Copy" }: { text: string; label?: string }) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(true);
    toast(`Copied ${text}`);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <button type="button" onClick={handleCopy} className="px-2.5 py-1 text-xs font-mono btn-ghost flex items-center gap-1 shrink-0">
      {copied ? <Check className="h-3 w-3 text-accent" /> : <Copy className="h-3 w-3" />}
      <span>{copied ? "Copied" : label}</span>
    </button>
  );
}
