import { z } from "zod";
import { eq, asc } from "drizzle-orm";
import { ORPCError } from "@orpc/server";
import { HeadObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { base } from "../__core/app";
import { authed } from "../middleware/auth";
import { db } from "../database";
import { profiles, processChapters } from "../database/schema";
import { s3 } from "../lib/s3";
import { avatarUrl } from "./profile-media";
import { chapterInput, mediaTypes, type ProcessBlock } from "../../shared/process";

/** Checks that every media item in process blocks was uploaded by this user and matches its block type. */
export async function validateProcessMedia(blocks: ProcessBlock[], userId: string) {
  const files = blocks.flatMap(b => "items" in b ? b.items.map(item => ({ ...item, kind: b.kind })) : []);
  if (files.length > 60) throw new ORPCError("BAD_REQUEST", { message: "Keep each chapter to 60 media files or fewer." });
  for (const file of files) {
    if (!file.key.startsWith(`process/${userId}/`) || file.key.includes("..")) throw new ORPCError("FORBIDDEN");
    const prefix = file.kind === "gallery" ? "image/" : `${file.kind}/`;
    if (!file.type.startsWith(prefix)) throw new ORPCError("BAD_REQUEST", { message: "Media does not match this block type." });
    try {
      const head = await s3.send(new HeadObjectCommand({ Bucket: globalThis.process.env.S3_BUCKET, Key: file.key }));
      if (!head.ContentLength || head.ContentLength > 50 * 1024 * 1024 || head.ContentType !== file.type) throw new Error("Invalid media");
    } catch { throw new ORPCError("BAD_REQUEST", { message: "An upload is missing or invalid. Upload it again before saving." }); }
  }
}

export const process = {
  mine: authed.handler(async ({ context }) => {
    const [p] = await db.select().from(profiles).where(eq(profiles.userId, context.user.id));
    return p ? db.select().from(processChapters).where(eq(processChapters.profileId, p.id)).orderBy(asc(processChapters.topic)) : [];
  }),
  public: base.input(z.object({ profileId: z.number().int().positive() })).handler(async ({ input }) => {
    const rows = await db.select().from(processChapters).where(eq(processChapters.profileId, input.profileId)).orderBy(asc(processChapters.topic));
    return rows.filter(row => row.blocks.length).map(row => ({ topic: row.topic, updatedAt: row.updatedAt, blocks: row.blocks }));
  }),
  save: authed.input(chapterInput).handler(async ({ input, context }) => {
    const [p] = await db.select().from(profiles).where(eq(profiles.userId, context.user.id));
    if (!p) throw new ORPCError("BAD_REQUEST", { message: "Set up your identity before saving a chapter." });
    await validateProcessMedia(input.blocks, context.user.id);
    const record = { id: `${p.id}:${input.topic}`, profileId: p.id, ...input, updatedAt: new Date().toISOString() };
    await db.insert(processChapters).values(record).onConflictDoUpdate({ target: processChapters.id, set: { blocks: input.blocks, updatedAt: record.updatedAt } });
    return record;
  }),
  presign: authed.input(z.object({ filename: z.string().min(1).max(200), contentType: z.enum(mediaTypes), size: z.number().int().positive().max(50 * 1024 * 1024) })).handler(async ({ input, context }) => {
    const key = `process/${context.user.id}/${crypto.randomUUID()}-${input.filename.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const url = await getSignedUrl(s3, new PutObjectCommand({ Bucket: globalThis.process.env.S3_BUCKET, Key: key, ContentType: input.contentType, ACL: "public-read" }), { expiresIn: 600, signableHeaders: new Set(["x-amz-acl"]) });
    return { key, url, publicUrl: avatarUrl(key) };
  }),
  urls: base.input(z.object({ keys: z.array(z.string().max(600)).max(60) })).handler(({ input }) => input.keys.map(key => key.startsWith("process/") && !key.includes("..") ? avatarUrl(key) : "")),
};