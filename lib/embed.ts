// Turns a TikTok / Instagram / YouTube link into an embeddable player URL.
export type Embed = { src: string; kind: "tiktok" | "instagram" | "youtube"; vertical: boolean } | null;

export function toEmbed(raw: string): Embed {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  const host = url.hostname.replace(/^www\.|^m\./, "");

  if (host === "youtu.be") {
    const id = url.pathname.slice(1);
    return id ? { kind: "youtube", src: `https://www.youtube-nocookie.com/embed/${id}`, vertical: false } : null;
  }
  if (host.endsWith("youtube.com")) {
    const shorts = url.pathname.match(/^\/shorts\/([\w-]+)/);
    if (shorts) return { kind: "youtube", src: `https://www.youtube-nocookie.com/embed/${shorts[1]}`, vertical: true };
    const id = url.searchParams.get("v");
    return id ? { kind: "youtube", src: `https://www.youtube-nocookie.com/embed/${id}`, vertical: false } : null;
  }
  if (host.endsWith("tiktok.com")) {
    const m = url.pathname.match(/\/video\/(\d+)/);
    return m ? { kind: "tiktok", src: `https://www.tiktok.com/embed/v2/${m[1]}`, vertical: true } : null;
  }
  if (host.endsWith("instagram.com")) {
    const m = url.pathname.match(/^\/(reel|p|tv)\/([\w-]+)/);
    return m ? { kind: "instagram", src: `https://www.instagram.com/${m[1]}/${m[2]}/embed`, vertical: true } : null;
  }
  return null;
}
