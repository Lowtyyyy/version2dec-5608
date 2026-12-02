import { z } from "zod";
export const processTopics = ["Ideas & inspiration", "Experiments & iterations", "Craft & making", "Tools & creative decisions", "The human behind the work"] as const;
export const mediaTypes = ["image/jpeg", "image/png", "image/webp", "image/gif", "video/mp4", "video/webm", "audio/mpeg", "audio/wav", "audio/x-wav", "audio/ogg"] as const;
export const safeLink = z.string().trim().max(2000).url().refine(value => {
  const url = new URL(value);
  return ["http:", "https:"].includes(url.protocol) && !url.username && !url.password;
}, "Use an http or https link without embedded credentials.");
const mediaSchema = z.object({ key: z.string().min(1).max(600), type: z.enum(mediaTypes), caption: z.string().max(1000) });
export const processBlockSchema = z.discriminatedUnion("kind", [
  z.object({ id: z.string().uuid(), kind: z.literal("text"), text: z.string().trim().min(1).max(10000) }),
  z.object({ id: z.string().uuid(), kind: z.literal("link"), url: safeLink, text: z.string().max(1000) }),
  z.object({ id: z.string().uuid(), kind: z.literal("gallery"), items: z.array(mediaSchema).min(1).max(12), text: z.string().max(2000) }),
  z.object({ id: z.string().uuid(), kind: z.enum(["video", "audio"]), items: z.array(mediaSchema).length(1), text: z.string().max(2000) }),
]);
export const chapterInput = z.object({ topic: z.number().int().min(0).max(4), blocks: z.array(processBlockSchema).max(40).refine(b => new Set(b.map(x => x.id)).size === b.length, "Duplicate blocks") });
export const creationProcessInput = z.array(processBlockSchema).max(20).refine(b => new Set(b.map(x => x.id)).size === b.length, "Duplicate blocks");
export type ProcessBlock = z.infer<typeof processBlockSchema>;
export type ProcessMedia = z.infer<typeof mediaSchema>;
export type Chapter = { topic: number; blocks: ProcessBlock[]; updatedAt: string };