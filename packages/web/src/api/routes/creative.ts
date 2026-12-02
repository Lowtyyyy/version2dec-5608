import { z } from "zod";
import { eq, desc, or, and, asc } from "drizzle-orm";
import { ORPCError } from "@orpc/server";
import { GetObjectCommand, PutObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { base } from "../__core/app";
import { authed } from "../middleware/auth";
import { db } from "../database";
import { profiles, creations, requests } from "../database/schema";
import { s3 } from "../lib/s3";
import { portfolioLinkSchema } from "../../shared/portfolio";
import { profileMedia, publicProfile, validateAvatar } from "./profile-media";
import { creationCategories as categories } from "../../shared/categories";
const profileInput = z.object({
  name: z.string().trim().min(2).max(60),
  location: z.string().trim().min(2).max(100),
  disciplines: z.string().trim().min(2).max(120),
  bio: z.string().trim().max(1200),
  available: z.string().max(200),
  avatarAsset: z.string().max(512).optional(),
  portfolioLinks: z.array(portfolioLinkSchema).max(12).optional(),
});
const assetUrl = async (asset: string) =>
  asset.startsWith("/")
    ? asset
    : getSignedUrl(s3, new GetObjectCommand({ Bucket: process.env.S3_BUCKET, Key: asset }), {
        expiresIn: 3600,
      });
export const creative = {
  ...profileMedia,
  list: base.handler(async () => {
    const rows = await db
      .select({ creation: creations, creator: profiles })
      .from(creations)
      .innerJoin(profiles, eq(creations.profileId, profiles.id))
      .where(eq(creations.hidden, false))
      .orderBy(desc(creations.id));
    return Promise.all(
      rows.map(async (r) => ({
        ...r.creation,
        creator: publicProfile(r.creator),
        url: await assetUrl(r.creation.asset),
      })),
    );
  }),
  creators: base.handler(async () => (await db.select().from(profiles)).map(publicProfile)),
  detail: base.input(z.object({ id: z.number().int().positive() })).handler(async ({ input }) => {
    const [r] = await db
      .select({ creation: creations, creator: profiles })
      .from(creations)
      .innerJoin(profiles, eq(creations.profileId, profiles.id))
      .where(and(eq(creations.id, input.id), eq(creations.hidden, false)));
    if (!r) throw new ORPCError("NOT_FOUND");
    return { ...r.creation, creator: publicProfile(r.creator), url: await assetUrl(r.creation.asset) };
  }),
  profile: base.input(z.object({ id: z.number().int().positive() })).handler(async ({ input }) => {
    const [p] = await db.select().from(profiles).where(eq(profiles.id, input.id));
    if (!p) throw new ORPCError("NOT_FOUND");
    return publicProfile(p);
  }),
  mine: authed.handler(async ({ context }) => {
    const [p] = await db.select().from(profiles).where(eq(profiles.userId, context.user.id));
    return p ? publicProfile(p) : null;
  }),
  myWorks: authed.handler(async ({ context }) => {
    const [p] = await db.select().from(profiles).where(eq(profiles.userId, context.user.id));
    if (!p) return [];
    const rows = await db
      .select()
      .from(creations)
      .where(and(eq(creations.profileId, p.id), eq(creations.hidden, false)))
      .orderBy(asc(creations.position), desc(creations.id));
    return Promise.all(rows.map(async (w) => ({ ...w, creator: publicProfile(p), url: await assetUrl(w.asset) })));
  }),
  editWork: authed
    .input(
      z.object({
        id: z.number().int().positive(),
        title: z.string().trim().min(2).max(120),
        description: z.string().max(2000),
        category: z.enum(categories),
        ai: z.enum(["HUMAN-MADE", "AI-ASSISTED", "AI-GENERATED"]),
        tools: z.string().max(300),
      }),
    )
    .handler(async ({ input, context }) => {
      const [p] = await db.select().from(profiles).where(eq(profiles.userId, context.user.id));
      const [w] = await db.select().from(creations).where(eq(creations.id, input.id));
      if (!p || !w || w.profileId !== p.id || w.hidden) throw new ORPCError("FORBIDDEN");
      const { id, ...data } = input;
      const [updated] = await db
        .update(creations)
        .set(data)
        .where(eq(creations.id, id))
        .returning();
      return updated;
    }),
  reorder: authed
    .input(z.object({ ids: z.array(z.number().int().positive()).max(1000) }))
    .handler(async ({ input, context }) => {
      const [p] = await db.select().from(profiles).where(eq(profiles.userId, context.user.id));
      if (!p) throw new ORPCError("FORBIDDEN");
      const owned = await db
        .select({ id: creations.id })
        .from(creations)
        .where(and(eq(creations.profileId, p.id), eq(creations.hidden, false)));
      if (
        new Set(input.ids).size !== input.ids.length ||
        input.ids.length !== owned.length ||
        owned.some((w) => !input.ids.includes(w.id))
      )
        throw new ORPCError("BAD_REQUEST");
      if (input.ids.length)
        await db.batch(
          input.ids.map((id, position) =>
            db
              .update(creations)
              .set({ position })
              .where(and(eq(creations.id, id), eq(creations.profileId, p.id))),
          ) as never,
        );
      return { saved: true };
    }),
  removeWork: authed
    .input(z.object({ id: z.number().int().positive() }))
    .handler(async ({ input, context }) => {
      const [p] = await db.select().from(profiles).where(eq(profiles.userId, context.user.id));
      const [w] = await db.select().from(creations).where(eq(creations.id, input.id));
      if (!p || !w || w.profileId !== p.id) throw new ORPCError("FORBIDDEN");
      await db.update(creations).set({ hidden: true }).where(eq(creations.id, input.id));
      return { removed: true };
    }),
  saveProfile: authed.input(profileInput).handler(async ({ context, input }) => {
    const [old] = await db.select().from(profiles).where(eq(profiles.userId, context.user.id));
    if (input.avatarAsset !== undefined && input.avatarAsset !== old?.avatarAsset) {
      await validateAvatar(input.avatarAsset, context.user.id);
    }
    if (old) {
      const [p] = await db
        .update(profiles)
        .set(input)
        .where(eq(profiles.userId, context.user.id))
        .returning();
      return publicProfile(p);
    }
    const [p] = await db
      .insert(profiles)
      .values({ ...input, userId: context.user.id })
      .returning();
    return publicProfile(p);
  }),
  presign: authed
    .input(
      z.object({
        filename: z.string().min(1).max(200),
        contentType: z.string(),
        size: z
          .number()
          .int()
          .positive()
          .max(50 * 1024 * 1024),
      }),
    )
    .handler(async ({ context, input }) => {
      if (
        !/^(image\/(jpeg|png|webp|gif)|video\/(mp4|webm)|audio\/(mpeg|wav|x-wav|ogg))$/.test(
          input.contentType,
        )
      )
        throw new ORPCError("BAD_REQUEST", {
          message: "Use a JPG, PNG, WebP, GIF, MP4, WebM, MP3, WAV or OGG file.",
        });
      const key = `uploads/${context.user.id}/${crypto.randomUUID()}-${input.filename.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
      return {
        key,
        url: await getSignedUrl(
          s3,
          new PutObjectCommand({
            Bucket: process.env.S3_BUCKET,
            Key: key,
            ContentType: input.contentType,
            ContentLength: input.size,
          }),
          { expiresIn: 600 },
        ),
      };
    }),
  publish: authed
    .input(
      z.object({
        title: z.string().trim().min(2).max(120),
        description: z.string().max(2000),
        category: z.enum(categories),
        asset: z.string().max(500),
        mediaType: z.string(),
        ai: z.enum(["AI-ASSISTED", "AI-GENERATED", "HUMAN-MADE"]),
        tools: z.string().max(300),
        personal: z.boolean(),
        commercial: z.boolean(),
        remix: z.boolean(),
        training: z.boolean(),
        price: z.number().int().min(0).max(1000000),
        exclusivePrice: z.number().int().min(0).max(1000000),
        claim: z.literal(true),
      }),
    )
    .handler(async ({ input, context }) => {
      const [p] = await db.select().from(profiles).where(eq(profiles.userId, context.user.id));
      if (!p) throw new ORPCError("BAD_REQUEST", { message: "Create your Digital Self first." });
      if (!input.asset.startsWith(`uploads/${context.user.id}/`)) throw new ORPCError("FORBIDDEN");
      const head = await s3.send(
        new HeadObjectCommand({ Bucket: process.env.S3_BUCKET, Key: input.asset }),
      );
      if (
        !head.ContentLength ||
        head.ContentLength > 50 * 1024 * 1024 ||
        head.ContentType !== input.mediaType
      )
        throw new ORPCError("BAD_REQUEST", { message: "The uploaded file is invalid." });
      const { claim: _claim, ...record } = input;
      const [c] = await db
        .insert(creations)
        .values({ ...record, profileId: p.id, createdAt: new Date().toISOString() })
        .returning();
      return c;
    }),
  request: authed
    .input(
      z.object({
        profileId: z.number().int().positive(),
        creationId: z.number().int().positive().optional(),
        kind: z.enum(["Personal use", "Commercial use", "Exclusive license", "Collaboration"]),
        message: z.string().trim().min(10).max(4000),
      }),
    )
    .handler(async ({ input, context }) => {
      const [p] = await db.select().from(profiles).where(eq(profiles.id, input.profileId));
      if (!p) throw new ORPCError("NOT_FOUND");
      if (p.demo)
        throw new ORPCError("BAD_REQUEST", {
          message: "This is a demo creator. Requests can be sent to published member profiles.",
        });
      if (p.userId === context.user.id)
        throw new ORPCError("BAD_REQUEST", { message: "You cannot send a request to yourself." });
      if (input.creationId) {
        const [c] = await db.select().from(creations).where(eq(creations.id, input.creationId));
        if (!c || c.hidden || c.profileId !== p.id) throw new ORPCError("BAD_REQUEST");
        if (
          (input.kind === "Personal use" && !c.personal) ||
          (input.kind === "Commercial use" && !c.commercial)
        )
          throw new ORPCError("BAD_REQUEST", { message: "This usage is not available." });
      }
      const [r] = await db
        .insert(requests)
        .values({
          ...input,
          name: context.user.name,
          email: context.user.email,
          senderId: context.user.id,
          createdAt: new Date().toISOString(),
        })
        .returning();
      return r;
    }),
  inbox: authed.handler(async ({ context }) => {
    const [p] = await db.select().from(profiles).where(eq(profiles.userId, context.user.id));
    return db
      .select()
      .from(requests)
      .where(
        p
          ? or(eq(requests.profileId, p.id), eq(requests.senderId, context.user.id))
          : eq(requests.senderId, context.user.id),
      )
      .orderBy(desc(requests.id));
  }),
};
