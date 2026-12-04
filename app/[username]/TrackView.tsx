"use client";

import { useEffect } from "react";

// Records one view per visit, then reports time on page when the visitor leaves.
export default function TrackView({ profileId }: { profileId: string }) {
  useEffect(() => {
    const storageKey = `pp_view_${profileId}`;
    let key: string | null = null;
    try {
      key = sessionStorage.getItem(storageKey);
    } catch {}
    const isNew = !key;
    if (!key) {
      key = crypto.randomUUID();
      try {
        sessionStorage.setItem(storageKey, key);
      } catch {}
    }
    const started = Date.now();

    if (isNew) {
      fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "start", profileId, key, referrer: document.referrer || null }),
        keepalive: true,
      }).catch(() => {});
    }

    let sent = false;
    const end = () => {
      if (sent || document.visibilityState !== "hidden") return;
      sent = true;
      const body = JSON.stringify({ type: "end", profileId, key, ms: Date.now() - started });
      navigator.sendBeacon?.("/api/track", new Blob([body], { type: "application/json" }));
    };
    document.addEventListener("visibilitychange", end);
    window.addEventListener("pagehide", end);
    return () => {
      document.removeEventListener("visibilitychange", end);
      window.removeEventListener("pagehide", end);
    };
  }, [profileId]);
  return null;
}
