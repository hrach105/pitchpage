"use client";

import { useEffect } from "react";

export default function TrackView({ profileId }: { profileId: string }) {
  useEffect(() => {
    const key = `pp_viewed_${profileId}`;
    try {
      if (sessionStorage.getItem(key)) return; // one view per visit
      sessionStorage.setItem(key, "1");
    } catch {
      /* storage blocked — still count */
    }
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profileId }),
      keepalive: true,
    }).catch(() => {});
  }, [profileId]);
  return null;
}
