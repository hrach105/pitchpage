"use client";

import { useState, useTransition } from "react";
import { setAlerts } from "../actions";

export default function AlertsToggle({ enabled }: { enabled: boolean }) {
  const [on, setOn] = useState(enabled);
  const [pending, start] = useTransition();
  return (
    <label className="flex cursor-pointer items-center gap-3 rounded-full bg-white px-4 py-2.5 text-sm font-semibold shadow-[0_2px_10px_rgba(0,0,0,0.05)]">
      <input
        type="checkbox"
        checked={on}
        disabled={pending}
        onChange={(e) => {
          const v = e.target.checked;
          setOn(v);
          start(() => setAlerts(v));
        }}
        className="h-4 w-4 accent-brand"
      />
      Email me when someone views my page
    </label>
  );
}
