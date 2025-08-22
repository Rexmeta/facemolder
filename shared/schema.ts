import { sql } from "drizzle-orm";
import { pgTable, text, varchar, real, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const images = pgTable("images", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"),
  originalImagePath: text("original_image_path").notNull(),
  processedImagePath: text("processed_image_path"),
  auValues: jsonb("au_values").notNull(),
  presetUsed: text("preset_used"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertImageSchema = createInsertSchema(images).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertImage = z.infer<typeof insertImageSchema>;
export type Image = typeof images.$inferSelect;

// Action Unit values schema
export const auValuesSchema = z.object({
  AU1: z.number().min(-3).max(3).default(0), // Inner Brow Raise
  AU2: z.number().min(-3).max(3).default(0), // Outer Brow Raise
  AU4: z.number().min(-3).max(3).default(0), // Brow Lower
  AU5: z.number().min(-3).max(3).default(0), // Upper Lid Raise
  AU6: z.number().min(-3).max(3).default(0), // Cheek Raise
  AU9: z.number().min(-3).max(3).default(0), // Nose Wrinkle
  AU12: z.number().min(-3).max(3).default(0), // Lip Corner Pull
  AU15: z.number().min(-3).max(3).default(0), // Lip Corner Depress
  AU17: z.number().min(-3).max(3).default(0), // Chin Raise
  AU20: z.number().min(-3).max(3).default(0), // Lip Stretch
  AU25: z.number().min(-3).max(3).default(0), // Lips Part
  AU26: z.number().min(-3).max(3).default(0), // Jaw Drop
});

export type AUValues = z.infer<typeof auValuesSchema>;

// Expression presets
export const expressionPresets = {
  happy: { AU6: 2.5, AU12: 3.0, AU25: 0.8 },
  sad: { AU1: 1.5, AU4: 2.0, AU15: 2.5, AU17: 1.0 },
  angry: { AU4: 3.0, AU9: 2.0, AU17: 1.5, AU20: 1.8 },
  surprised: { AU1: 2.5, AU2: 2.8, AU5: 3.0, AU25: 2.0, AU26: 2.5 },
  neutral: {},
  tired: { AU4: 1.5, AU5: -2.0, AU15: 1.0 },
  lovely: { AU6: 2.0, AU12: 2.5, AU1: 1.2 },
  determined: { AU4: 2.5, AU17: 2.0, AU20: 1.5 }
} as const;

export type ExpressionPreset = keyof typeof expressionPresets;
