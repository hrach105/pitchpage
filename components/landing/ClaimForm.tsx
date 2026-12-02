"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function ClaimForm({ buttonLabel = "Claim it free" }: { buttonLabel?: string }) {
  const router = useRouter();
  const [name, setName] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const clean = name.toLowerCase().replace(/[^a-z0-9._]/g, "");
    router.push(clean ? `/login?username=${encodeURIComponent(clean)}` : "/login");
  }

  return (
    <form
      onSubmit={submit}
      className="flex w-full max-w-[540px] flex-wrap justify-center gap-2 rounded-[18px] bg-white p-2 shadow-soft"
    >
      <label htmlFor="claim" className="flex flex-[1_1_260px] items-center px-3.5 text-[17px] text-subtle">
        pitchpage.co/
        <input
          id="claim"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="yourname"
          autoComplete="off"
          className="min-w-[60px] flex-1 bg-transparent px-0.5 py-3.5 text-ink outline-none"
        />
      </label>
      <button type="submit" className="btn-primary px-6 py-3.5">
        {buttonLabel}
      </button>
    </form>
  );
}
