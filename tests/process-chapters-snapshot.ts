import { createRequire } from "node:module";
import { db } from "../packages/web/src/api/database";
const require = createRequire(new URL("../packages/web/package.json", import.meta.url));
const { sql } = require("drizzle-orm");
const file = Bun.file("/tmp/mesh-chapter-test.json");
if (await file.exists()) throw new Error("Clean previous test first");
const before = await Promise.all(["profiles", "creations", "requests", "process_chapters"].map(t => db.all(sql.raw(`SELECT * FROM ${t} ORDER BY rowid`))));
await Bun.write(file, JSON.stringify({ before, accounts: [] }));