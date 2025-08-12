import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertDetectionSchema, insertRecordingSchema, updateSettingsSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Detection routes
  app.get("/api/detections", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      const detections = await storage.getDetections(limit);
      res.json(detections);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch detections" });
    }
  });

  app.post("/api/detections", async (req, res) => {
    try {
      const validatedData = insertDetectionSchema.parse(req.body);
      const detection = await storage.createDetection(validatedData);
      res.json(detection);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid detection data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create detection" });
      }
    }
  });

  app.delete("/api/detections/:id", async (req, res) => {
    try {
      const success = await storage.deleteDetection(req.params.id);
      if (success) {
        res.json({ message: "Detection deleted successfully" });
      } else {
        res.status(404).json({ message: "Detection not found" });
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to delete detection" });
    }
  });

  app.delete("/api/detections", async (req, res) => {
    try {
      await storage.clearDetections();
      res.json({ message: "All detections cleared successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to clear detections" });
    }
  });

  // Recording routes
  app.get("/api/recordings", async (req, res) => {
    try {
      const recordings = await storage.getRecordings();
      res.json(recordings);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch recordings" });
    }
  });

  app.post("/api/recordings", async (req, res) => {
    try {
      const validatedData = insertRecordingSchema.parse(req.body);
      const recording = await storage.createRecording(validatedData);
      res.json(recording);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid recording data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create recording" });
      }
    }
  });

  app.patch("/api/recordings/:id", async (req, res) => {
    try {
      const updates = insertRecordingSchema.partial().parse(req.body);
      const recording = await storage.updateRecording(req.params.id, updates);
      if (recording) {
        res.json(recording);
      } else {
        res.status(404).json({ message: "Recording not found" });
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid recording data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to update recording" });
      }
    }
  });

  // Settings routes
  app.get("/api/settings", async (req, res) => {
    try {
      const settings = await storage.getSettings();
      res.json(settings);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch settings" });
    }
  });

  app.patch("/api/settings", async (req, res) => {
    try {
      const validatedData = updateSettingsSchema.parse(req.body);
      const settings = await storage.updateSettings(validatedData);
      res.json(settings);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid settings data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to update settings" });
      }
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
