import { createRequire } from "node:module";
import { db } from "../packages/web/src/api/database";
import { profiles, processChapters, user } from "../packages/web/src/api/database/schema";
import { s3 } from "../packages/web/src/api/lib/s3";
const require = createRequire(new URL("../packages/web/package.json", import.meta.url));
const { eq, sql } = require("drizzle-orm");
const { DeleteObjectCommand } = require("@aws-sdk/client-s3");
const file = Bun.file("/tmp/mesh-chapter-test.json");
if (await file.exists()) {
  const meta = await file.json();
  for (const account of meta.accounts) {
    if (!/^mesh-chapter-test-\d+@example\.invalid$/.test(account.email)) throw new Error("Not a test account");
    const [u] = await db.select().from(user).where(eq(user.id, account.userId));
    if (!u || u.email !== account.email) throw new Error("Test identity mismatch");
    for (const key of account.keys) {
      if (!key.startsWith(`process/${u.id}/`)) throw new Error("Not a test upload");
      await s3.send(new DeleteObjectCommand({ Bucket: process.env.S3_BUCKET, Key: key }));
    }
    const [p] = await db.select().from(profiles).where(eq(profiles.userId, u.id));
    if (p) { await db.delete(processChapters).where(eq(processChapters.profileId, p.id)); await db.delete(profiles).where(eq(profiles.id, p.id)); }
    await db.delete(user).where(eq(user.id, u.id));
  }
  const after = await Promise.all(["profiles", "creations", "requests", "process_chapters"].map(t => db.all(sql.raw(`SELECT * FROM ${t} ORDER BY rowid`))));
  if (JSON.stringify(after) !== JSON.stringify(meta.before)) throw new Error("Original records changed");
  await file.delete();
  console.log("Test accounts/content/uploads cleaned; all original profiles, works, inquiries and chapters unchanged.");
}