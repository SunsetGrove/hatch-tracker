"use client";

import * as React from "react";

import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";

interface MoneyInputProps
  extends Omit<React.ComponentProps<"input">, "value" | "onChange" | "type"> {
  /** Integer cents. */
  valueCents: number;
  /** Called with the new integer-cents value on every keystroke. */
  onValueCentsChange: (cents: number) => void;
}

/**
 * A dollars-denominated text input backed by an integer-cents value. Keeps
 * a local string draft so the user can type "12." or "12.5" without the
 * cursor jumping, while still reporting a parsed cents value on every
 * change for live-computed previews (Total/Balance/Paid-in-Full).
 */
function MoneyInput({
  valueCents,
  onValueCentsChange,
  className,
  ...props
}: MoneyInputProps) {
  const [draft, setDraft] = React.useState((valueCents / 100).toFixed(2));
  // Tracks the last `valueCents` we've seen so we can detect an external
  // change (e.g. loading a different row) and resync the draft during
  // render, without a useEffect (React's recommended pattern for
  // "adjusting state when a prop changes").
  const [prevValueCents, setPrevValueCents] = React.useState(valueCents);

  if (valueCents !== prevValueCents) {
    setPrevValueCents(valueCents);
    setDraft((valueCents / 100).toFixed(2));
  }

  return (
    <div className={cn("relative", className)}>
      <span className="pointer-events-none absolute top-1/2 left-2 -translate-y-1/2 text-muted-foreground text-sm">
        $
      </span>
      <Input
        {...props}
        type="text"
        inputMode="decimal"
        className="pl-5"
        value={draft}
        onChange={(e) => {
          const next = e.target.value;
          setDraft(next);
          const parsed = Number.parseFloat(next);
          onValueCentsChange(Number.isNaN(parsed) ? 0 : Math.round(parsed * 100));
        }}
        onBlur={(e) => {
          setDraft((valueCents / 100).toFixed(2));
          props.onBlur?.(e);
        }}
      />
    </div>
  );
}

export { MoneyInput };
