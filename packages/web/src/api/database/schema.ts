import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";
import type { PortfolioLink } from "../../shared/portfolio";
import type { ProcessBlock } from "../../shared/process";
export * from "./auth-schema";
export const profiles = sqliteTable("profiles", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: text("user_id").notNull().unique(),
  name: text("name").notNull(),
  location: text("location").notNull(),
  disciplines: text("disciplines").notNull(),
  bio: text("bio").notNull(),
  available: text("available").notNull(),
  avatarAsset: text("avatar_asset").notNull().default(""),
  portfolioLinks: text("portfolio_links", { mode: "json" }).$type<PortfolioLink[]>().notNull().default(sql`'[]'`),
  demo: integer("demo", { mode: "boolean" }).notNull().default(false),
});
export const creations = sqliteTable("creations", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  profileId: integer("profile_id")
    .notNull()
    .references(() => profiles.id),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  asset: text("asset").notNull(),
  mediaType: text("media_type").notNull(),
  ai: text("ai").notNull(),
  tools: text("tools").notNull(),
  personal: integer("personal", { mode: "boolean" }).notNull(),
  commercial: integer("commercial", { mode: "boolean" }).notNull(),
  remix: integer("remix", { mode: "boolean" }).notNull(),
  training: integer("training", { mode: "boolean" }).notNull(),
  price: integer("price").notNull(),
  exclusivePrice: integer("exclusive_price").notNull(),
  createdAt: text("created_at").notNull(),
  demo: integer("demo", { mode: "boolean" }).notNull().default(false),
  position: integer("position").notNull().default(0),
  hidden: integer("hidden", { mode: "boolean" }).notNull().default(false),
});
export const requests = sqliteTable("requests", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  senderId: text("sender_id").notNull(),
  profileId: integer("profile_id")
    .notNull()
    .references(() => profiles.id),
  creationId: integer("creation_id").references(() => creations.id),
  name: text("name").notNull(),
  email: text("email").notNull(),
  kind: text("kind").notNull(),
  message: text("message").notNull(),
  createdAt: text("created_at").notNull(),
});
export const processChapters = sqliteTable("process_chapters", {
  id: text("id").primaryKey(),
  profileId: integer("profile_id").notNull().references(() => profiles.id),
  topic: integer("topic").notNull(),
  blocks: text("blocks", { mode: "json" }).$type<ProcessBlock[]>().notNull(),
  updatedAt: text("updated_at").notNull(),
});
