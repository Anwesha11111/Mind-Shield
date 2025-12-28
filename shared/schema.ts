export * from "./models/auth";
export * from "./models/chat";

import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Users (managed by Replit Auth usually, but we keep a local record for relations)
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const linkedAccounts = pgTable("linked_accounts", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(), // Foreign key to users.id would go here in real DB
  platform: text("platform").notNull(), // 'twitter', 'instagram'
  platformUsername: text("platform_username").notNull(),
  connectedAt: timestamp("connected_at").defaultNow(),
});

export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  linkedAccountId: integer("linked_account_id").notNull(),
  content: text("content").notNull(),
  imageUrl: text("image_url"),
  platformPostId: text("platform_post_id"), // Original ID
  isBrainrot: boolean("is_brainrot").default(false),
  brainrotScore: integer("brainrot_score").default(0), // 0-100
  analysisReasoning: text("analysis_reasoning"),
  status: text("status").notNull().default("pending"), // pending, scanned, removed
  scannedAt: timestamp("scanned_at"),
});

// Zod Schemas
export const insertUserSchema = createInsertSchema(users).pick({ username: true });
export const insertLinkedAccountSchema = createInsertSchema(linkedAccounts).omit({ id: true, connectedAt: true });
export const insertPostSchema = createInsertSchema(posts).omit({ id: true, scannedAt: true });

// Types
export type User = typeof users.$inferSelect;
export type LinkedAccount = typeof linkedAccounts.$inferSelect;
export type Post = typeof posts.$inferSelect;

export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertLinkedAccount = z.infer<typeof insertLinkedAccountSchema>;
export type InsertPost = z.infer<typeof insertPostSchema>;

export const PLATFORMS = ["twitter", "instagram", "tiktok"] as const;
