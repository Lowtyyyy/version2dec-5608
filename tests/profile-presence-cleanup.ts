import { createRequire } from "node:module";
import { db } from "../packages/web/src/api/database";
import { profiles, user } from "../packages/web/src/api/database/schema";
import { s3 } from "../packages/web/src/api/lib/s3";
const require = createRequire(new URL("../packages/web/package.json", import.meta.url));
const { DeleteObjectCommand } = require("@aws-sdk/client-s3");
const { eq, and } = require("drizzle-orm");
const file = Bun.file("/tmp/mesh-profile-test-account.json");
if (await file.exists()) {
  const test = await file.json();
  if (!/^mesh-profile-test-\d+@example\.invalid$/.test(test.email)) throw new Error("Not a disposable test account");
  const [account] = await db.select().from(user).where(and(eq(user.id, test.userId), eq(user.email, test.email)));
  if (!account) throw new Error("Test account identity mismatch");
  for (const key of test.keys) {
    if (!key.startsWith(`avatars/${test.userId}/`)) throw new Error("Not a test avatar");
    await s3.send(new DeleteObjectCommand({ Bucket: process.env.S3_BUCKET, Key: key }));
  }
  await db.delete(profiles).where(eq(profiles.userId, test.userId));
  await db.delete(user).where(eq(user.id, test.userId));
  const [lowty] = await db.select().from(profiles).where(eq(profiles.id, 5));
  const before = test.lowtyBefore;
  for (const field of ["userId", "name", "bio", "disciplines", "available", "avatarAsset", "portfolioLinks"] as const) {
    if (JSON.stringify(lowty[field]) !== JSON.stringify(before[field])) throw new Error(`Existing Lowty field changed during test: ${field}`);
  }
  await file.delete();
  console.log("Disposable test account/avatar removed; Lowty profile unchanged.");
}