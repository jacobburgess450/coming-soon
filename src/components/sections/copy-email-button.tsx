"use client";

import { useState } from "react";

export function CopyEmailButton({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setState("copied");
    } catch {
      setState("failed");
    }
    window.setTimeout(() => setState("idle"), 2500);
  }

  return (
    <>
      <button
        type="button"
        onClick={copy}
        className="inline-flex items-center border border-walnut px-5 py-3 text-sm font-medium tracking-wide transition-colors duration-200 hover:bg-walnut hover:text-cream"
      >
        {state === "copied" ? "Copied" : "Copy email address"}
      </button>
      <span role="status" aria-live="polite" className="ml-3 text-sm text-muted">
        {state === "copied" ? "Email address copied to the clipboard." : null}
        {state === "failed" ? "Couldn't copy. Select the address above instead." : null}
      </span>
    </>
  );
}
