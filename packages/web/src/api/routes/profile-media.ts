import { z } from "zod";
import { ORPCError } from "@orpc/server";
import { PutObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { authed } from "../middleware/auth";
import { s3 } from "../lib/s3";
import { profiles } from "../database/schema";

export const avatarUrl = (key: string) => key ? `https://${process.env.S3_BUCKET}.t3.tigrisfiles.io/${key.split("/").map(encodeURIComponent).join("/")}` : "";
export const publicProfile = (profile: typeof profiles.$inferSelect) => ({ ...profile, avatarUrl: avatarUrl(profile.avatarAsset) });

export async function validateAvatar(key: string, userId: string) {
  if (!key) return;
  if (!key.startsWith(`avatars/${userId}/`) || key.includes("..")) throw new ORPCError("FORBIDDEN");
  try {
    const file = await s3.send(new HeadObjectCommand({ Bucket: process.env.S3_BUCKET, Key: key }));
    if (!file.ContentLength || file.ContentLength > 5 * 1024 * 1024 || !/^image\/(jpeg|png|webp)$/.test(file.ContentType ?? "")) {
      throw new Error("Unsupported photo");
    }
  } catch {
    throw new ORPCError("BAD_REQUEST", { message: "Upload a JPG, PNG or WebP profile photo under 5 MB before saving." });
  }
}

export const profileMedia = {
  presignAvatar: authed.input(z.object({
    filename: z.string().min(1).max(200),
    contentType: z.enum(["image/jpeg", "image/png", "image/webp"]),
    size: z.number().int().positive().max(5 * 1024 * 1024),
  })).handler(async ({ input, context }) => {
    const ext = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[input.contentType];
    const key = `avatars/${context.user.id}/${crypto.randomUUID()}.${ext}`;
    const url = await getSignedUrl(s3, new PutObjectCommand({
      Bucket: process.env.S3_BUCKET, Key: key, ContentType: input.contentType, ACL: "public-read",
    }), { expiresIn: 600, signableHeaders: new Set(["x-amz-acl"]) });
    return { key, url, publicUrl: avatarUrl(key) };
  }),
};