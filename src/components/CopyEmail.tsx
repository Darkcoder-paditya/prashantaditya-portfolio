"use client";
import { useState } from "react";

export function CopyEmail({ email }: { email: string }) {
  const [label, setLabel] = useState("Copy email");
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setLabel("Copied");
    } catch {
      setLabel("Copy failed, select it above");
    }
    setTimeout(() => setLabel("Copy email"), 2500);
  }
  return <button type="button" className="button" onClick={copy} aria-live="polite">{label}</button>;
}
