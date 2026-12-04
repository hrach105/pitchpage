// Public page templates. Aurora is free; Midnight and Clean are premium (Pro+).
export const TEMPLATES = ["aurora", "midnight", "clean"] as const;
export type TemplateId = (typeof TEMPLATES)[number];

export type Theme = {
  name: string;
  desc: string;
  premium: boolean;
  page: string; // page background + text
  banner: string; // top banner
  card: string; // card surface
  muted: string; // secondary text
  chip: string; // niche chips
  stat: string; // stat tiles
  button: string; // primary CTA
  accent: string; // prices / links
  swatch: string; // preview colours in the picker
};

export const THEMES: Record<TemplateId, Theme> = {
  aurora: {
    name: "Aurora",
    desc: "Soft pastel glow",
    premium: false,
    page: "bg-paper text-ink",
    banner: "bg-linear-to-br from-lavender via-sky to-mint",
    card: "bg-white shadow-[0_2px_10px_rgba(0,0,0,0.04)]",
    muted: "text-muted",
    chip: "bg-lavender-soft",
    stat: "bg-paper",
    button: "bg-ink text-white hover:opacity-90",
    accent: "text-brand",
    swatch: "bg-linear-to-br from-lavender via-sky to-mint",
  },
  midnight: {
    name: "Midnight",
    desc: "Bold dark, video-first",
    premium: true,
    page: "bg-[#0E0E14] text-white",
    banner: "bg-linear-to-br from-[#3B2A8F] via-[#1C1838] to-[#0E0E14]",
    card: "bg-[#17171F] ring-1 ring-white/10",
    muted: "text-[#B9B6CC]",
    chip: "bg-white/10",
    stat: "bg-white/5",
    button: "bg-lavender text-ink hover:opacity-90",
    accent: "text-lavender",
    swatch: "bg-linear-to-br from-[#3B2A8F] to-[#0E0E14]",
  },
  clean: {
    name: "Clean",
    desc: "Minimal, editorial",
    premium: true,
    page: "bg-white text-ink",
    banner: "bg-[#F1F0EC]",
    card: "bg-white ring-1 ring-line",
    muted: "text-muted",
    chip: "bg-paper",
    stat: "bg-paper",
    button: "bg-brand text-white hover:bg-brand-dark",
    accent: "text-brand",
    swatch: "bg-[#F1F0EC]",
  },
};

export const themeFor = (id: string | null | undefined) => THEMES[(TEMPLATES as readonly string[]).includes(id ?? "") ? (id as TemplateId) : "aurora"];
