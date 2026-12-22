"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { useSite } from "./site-provider";
import type { ApiPlaygroundConfig } from "@/lib/types";

export function ApiPlayground({ items }: { items: ApiPlaygroundConfig[] }) {
  const { motionOn } = useSite();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [status, setStatus] = useState("Ready — click Send");
  const [latency, setLatency] = useState("--");
  const [responseText, setResponseText] = useState('// Click "Send Simulated Request" to inspect the JSON response.');

  if (items.length === 0) return null;
  const active = items[selectedIdx] ?? items[0];

  const handleSelect = (idx: number) => {
    setSelectedIdx(idx);
    setStatus("Ready — click Send");
    setLatency("--");
    setResponseText('// Click "Send Simulated Request" to inspect the JSON response.');
  };

  const handleRun = () => {
    setStatus("Sending...");
    setTimeout(() => {
      setStatus("200 OK");
      setLatency(active.latencyLabel);
      setResponseText(active.responseSample);
    }, motionOn ? 240 : 0);
  };

  return (
    <section
      className="border-y border-line py-16"
      style={{ backgroundColor: "color-mix(in srgb, var(--bg-elev) 45%, transparent)" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-mono uppercase tracking-widest text-accent">Proof Through Demonstration</p>
            <h2 className="display-heading text-3xl sm:text-4xl font-bold tracking-tight mt-1">
              Interactive API Playground
            </h2>
            <p className="text-sm text-muted mt-1">
              Inspect how key backend endpoints are structured — simulated locally with realistic payloads.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 text-xs font-mono">
            {items.map((item, idx) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleSelect(idx)}
                className={`px-3 py-1.5 ${idx === selectedIdx ? "btn-accent font-semibold" : "btn-ghost text-muted"}`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-5 surface p-5 space-y-4">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="px-2 py-0.5 rounded bg-accent-soft text-accent font-semibold">{active.method}</span>
              <span className="text-muted">Latency: {latency}</span>
            </div>
            <div className="surface-soft p-3 font-mono text-xs break-all">{active.path}</div>
            <p className="text-xs text-muted leading-relaxed">{active.description}</p>
            <div className="space-y-1.5">
              <div className="text-[11px] font-mono text-muted">REQUEST SAMPLE</div>
              <pre className="surface-soft p-3 text-xs font-mono overflow-x-auto leading-relaxed">
                {active.requestSample}
              </pre>
            </div>
            <button
              type="button"
              onClick={handleRun}
              className="w-full py-2.5 text-xs font-mono font-semibold btn-accent cta-shimmer flex items-center justify-center gap-2"
            >
              <Play className="h-3.5 w-3.5" />
              Send Simulated Request
            </button>
          </div>

          <div className="lg:col-span-7 surface p-5 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between text-xs font-mono pb-3 border-b border-line">
              <span>RESPONSE</span>
              <span className="text-accent">{status}</span>
            </div>
            <pre className="flex-1 surface-soft p-4 text-xs font-mono overflow-x-auto leading-relaxed min-h-[220px]">
              {responseText}
            </pre>
            {active.architectureNote && (
              <div className="text-[11px] font-mono text-muted">{active.architectureNote}</div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
