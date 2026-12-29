"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Call, Fault } from "@/lib/burst";
import { arc, beds, glow, rings, scale, segment, teeth } from "@/lib/reactor";
import { report } from "@/lib/report";

type Run = { fault: Fault; calls: Call[] };

const FAULTS: { id: Fault; label: string }[] = [
  { id: "down", label: "Crash it" },
  { id: "slow", label: "Slow it" },
  { id: "none", label: "Leave it" },
];
const LANES = [
  { id: "plain", label: "No protection" },
  { id: "guarded", label: "Protected" },
] as const;

const isBroken = (call?: Call) => call?.outcome === "failed" || call?.outcome === "late";

async function stream(fault: Fault, signal: AbortSignal, show: (calls: Call[]) => void) {
  const response = await fetch(`/api/run?fault=${fault}`, { signal });
  if (!response.ok || !response.body) throw new Error(`The server answered ${response.status}`);
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  const calls: Call[] = [];
  let rest = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return calls;
    const lines = (rest + value).split("\n");
    rest = lines.pop() ?? "";
    for (const line of lines) calls.push(JSON.parse(line));
    show([...calls]);
  }
}

/** The reactor: each click sends real requests through this site's server and lights a segment for each one. */
export function LiveSystem({ first }: { first: Run }) {
  const [finished, setFinished] = useState(first);
  const [live, setLive] = useState<Run | null>(null);
  const [lost, setLost] = useState(false);
  const [asked, setAsked] = useState(false);
  const current = useRef<AbortController>(null);
  const size = first.calls.length;

  const run = useCallback(async (fault: Fault) => {
    current.current?.abort();
    const stop = (current.current = new AbortController());
    setLost(false);
    setLive({ fault, calls: [] });
    try {
      const calls = await stream(fault, stop.signal, (calls) => !stop.signal.aborted && setLive({ fault, calls }));
      if (stop.signal.aborted) return;
      if (calls.length !== size) throw new Error("The run was cut short");
      setFinished({ fault, calls });
    } catch {
      if (stop.signal.aborted) return;
      setLost(true);
    }
    setLive(null);
  }, [size]);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const soon = setTimeout(() => { if (!current.current) run("down"); }, 900);
    return () => {
      clearTimeout(soon);
      current.current?.abort();
    };
  }, [run]);

  const { fault, calls } = live ?? finished;
  const guarded = calls.filter((c) => c.lane === "guarded");
  const onBackup = ["backup", "skipped"].includes(guarded.at(-1)?.outcome ?? "");

  return (
    <>
      <div className={live ? "reactor live" : "reactor"}>
        <svg className="glow" viewBox="0 0 800 800" aria-hidden="true" dangerouslySetInnerHTML={{ __html: glow + scale + beds }} />
        <svg className="teeth" viewBox="0 0 800 800" aria-hidden="true" dangerouslySetInnerHTML={{ __html: teeth }} />
        <svg viewBox="0 0 800 800" aria-hidden="true">
          {LANES.map(({ id, label }) => {
            const [r0, r1] = rings[id];
            return (
              <g key={id}>
                <path id={`label-${id}`} d={arc((r0 + r1) / 2 - 9, -150, -30)} fill="none" />
                <text><textPath href={`#label-${id}`} startOffset="50%">{label}</textPath></text>
                {Array.from({ length: size / 2 }, (_, n) => {
                  const call = calls.find((c) => c.lane === id && c.n === n);
                  return <path key={n} className={`call ${call?.outcome ?? "waiting"}`} d={segment(id, n, isBroken(call))} />;
                })}
              </g>
            );
          })}
        </svg>
        <p className="count" aria-hidden="true">
          <b>{guarded.length}/{size / 2}</b>
          answered
          <small>{onBackup ? "Using backup" : "Service OK"}</small>
        </p>
      </div>

      <section className="panel demo" aria-labelledby="demo">
        <h2 id="demo">What if a service goes down?</h2>
        <p>Every app leans on services that can fail. Both rings get the same 12 requests. The outer one has no protection. The inner one is how I'd ship it.</p>
        <p className="faults">
          {FAULTS.map(({ id, label }) => (
            <button key={id} type="button" className="button" aria-pressed={fault === id} onClick={() => { setAsked(true); run(id); }}>{label}</button>
          ))}
        </p>
        <ul className="key" aria-label="Segment colours">
          <li><i className="ok" />Answered</li>
          <li><i className="backup" />Answered by the backup</li>
          <li><i className="failed" />Failed or stuck</li>
        </ul>
        <p className="result" aria-live={asked ? "polite" : "off"}>
          {live ? "Sending 12 requests down each ring." : `${lost ? "That run didn't finish, so this is the last one that did. " : ""}${report(calls)}`}
        </p>
        <p className="note">The failing service and its backup are simulated. The timeout and circuit breaker are real code, running on this site's server.</p>
      </section>
    </>
  );
}
