"use client";

import * as React from "react";

const DESKTOP_QUERY = "(min-width: 1024px)";

function subscribeToDesktopQuery(callback: () => void) {
  const mql = window.matchMedia(DESKTOP_QUERY);
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function getIsDesktopSnapshot() {
  return window.matchMedia(DESKTOP_QUERY).matches;
}

function getServerSnapshot() {
  return false;
}

/**
 * Tracks the `lg:` breakpoint (1024px) so callers can render exactly one of
 * a Dialog/Sheet pair at a time instead of mounting both simultaneously.
 *
 * Mounting both a Dialog and a Sheet at once (even with one hidden via CSS)
 * is a real bug, not just wasted render: Radix's focus-trap "hide
 * everything else from assistive tech" side effect runs for every open
 * Dialog/Sheet root. With two roots open at the same time, each one's
 * effect marks the OTHER root's content `aria-hidden="true"` too — so the
 * visually-shown modal ends up invisible to screen readers. Rendering only
 * one root (gated on this hook) keeps exactly one Radix root "open" at a
 * time and avoids that.
 *
 * Uses useSyncExternalStore (not a state-setting effect) since matchMedia
 * is an external browser API being subscribed to, not something to
 * synchronize via useEffect.
 */
export function useIsDesktop() {
  return React.useSyncExternalStore(
    subscribeToDesktopQuery,
    getIsDesktopSnapshot,
    getServerSnapshot
  );
}
