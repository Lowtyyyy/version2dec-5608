import { z } from "zod";

export const portfolioPlatforms = ["Website", "SoundCloud", "Bandcamp", "Vimeo", "Behance", "Instagram", "Other"] as const;
export const safePortfolioUrl = (value: string) => {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password;
  } catch { return false; }
};
export const portfolioLinkSchema = z.object({
  platform: z.enum(portfolioPlatforms),
  url: z.string().trim().max(2048).refine(safePortfolioUrl, "Use a full http:// or https:// URL without login credentials."),
  embed: z.boolean().default(false),
}).refine((link) => !link.embed || Boolean(portfolioEmbedUrl(link)), {
  message: "Embeds need a soundcloud.com profile/track/playlist or a Vimeo video URL.",
});
export type PortfolioLink = { platform: typeof portfolioPlatforms[number]; url: string; embed: boolean };

export function portfolioEmbedUrl(link: Pick<PortfolioLink, "platform" | "url">): string | null {
  if (!safePortfolioUrl(link.url)) return null;
  const url = new URL(link.url);
  const host = url.hostname.toLowerCase();
  if (link.platform === "SoundCloud" && ["soundcloud.com", "www.soundcloud.com"].includes(host) && url.pathname !== "/") {
    const source = `https://soundcloud.com${url.pathname}${url.search}`;
    return `https://w.soundcloud.com/player/?url=${encodeURIComponent(source)}&auto_play=false&hide_related=true&visual=false`;
  }
  if (link.platform === "Vimeo" && ["vimeo.com", "www.vimeo.com", "player.vimeo.com"].includes(host)) {
    const match = url.pathname.match(/^\/(?:video\/)?(\d+)(?:\/([a-zA-Z0-9]+))?\/?$/);
    if (!match) return null;
    const result = new URL(`https://player.vimeo.com/video/${match[1]}`);
    const hash = url.searchParams.get("h") || match[2];
    if (hash && /^[a-zA-Z0-9]+$/.test(hash)) result.searchParams.set("h", hash);
    result.searchParams.set("dnt", "1");
    return result.toString();
  }
  return null;
}