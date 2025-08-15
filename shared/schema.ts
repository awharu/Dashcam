import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, real, boolean, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const detections = pgTable("detections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  confidence: real("confidence").notNull(),
  distance: real("distance"),
  boundingBox: text("bounding_box").notNull(), // JSON string of bounding box coordinates
  imageData: text("image_data"), // Base64 encoded image
  verified: boolean("verified").default(false),
});

export const recordings = pgTable("recordings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  startTime: timestamp("start_time").defaultNow().notNull(),
  endTime: timestamp("end_time"),
  filename: text("filename").notNull(),
  size: integer("size"), // File size in bytes
  detectionCount: integer("detection_count").default(0),
  isEmergency: boolean("is_emergency").default(false),
});

export const settings = pgTable("settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sensitivityLevel: real("sensitivity_level").default(0.75),
  confidenceThreshold: real("confidence_threshold").default(0.7),
  alertDistance: real("alert_distance").default(500),
  audioEnabled: boolean("audio_enabled").default(true),
  autoRecording: boolean("auto_recording").default(false),
  distanceAlerts: boolean("distance_alerts").default(true),
  recordingQuality: text("recording_quality").default("720p"),
  nightVisionMode: text("night_vision_mode").default('auto'),
  nightVisionBrightness: real("night_vision_brightness").default(0),
  nightVisionContrast: real("night_vision_contrast").default(1),
  nightVisionGamma: real("night_vision_gamma").default(1),
  nightVisionEdgeEnhancement: boolean("night_vision_edge_enhancement").default(false),
});

export const insertDetectionSchema = createInsertSchema(detections).omit({
  id: true,
  timestamp: true,
});

export const insertRecordingSchema = createInsertSchema(recordings).omit({
  id: true,
  startTime: true,
});

export const insertSettingsSchema = createInsertSchema(settings).omit({
  id: true,
});

export const updateSettingsSchema = createInsertSchema(settings).omit({
  id: true,
}).partial();

export type InsertDetection = z.infer<typeof insertDetectionSchema>;
export type Detection = typeof detections.$inferSelect;

export type InsertRecording = z.infer<typeof insertRecordingSchema>;
export type Recording = typeof recordings.$inferSelect;

export type InsertSettings = z.infer<typeof insertSettingsSchema>;
export type Settings = typeof settings.$inferSelect;
export type UpdateSettings = z.infer<typeof updateSettingsSchema>;
