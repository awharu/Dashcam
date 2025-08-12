import { type Detection, type InsertDetection, type Recording, type InsertRecording, type Settings, type InsertSettings, type UpdateSettings } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Detections
  createDetection(detection: InsertDetection): Promise<Detection>;
  getDetections(limit?: number): Promise<Detection[]>;
  getDetectionById(id: string): Promise<Detection | undefined>;
  deleteDetection(id: string): Promise<boolean>;
  clearDetections(): Promise<boolean>;

  // Recordings
  createRecording(recording: InsertRecording): Promise<Recording>;
  getRecordings(): Promise<Recording[]>;
  getRecordingById(id: string): Promise<Recording | undefined>;
  updateRecording(id: string, updates: Partial<InsertRecording>): Promise<Recording | undefined>;
  deleteRecording(id: string): Promise<boolean>;

  // Settings
  getSettings(): Promise<Settings>;
  updateSettings(updates: UpdateSettings): Promise<Settings>;
}

export class MemStorage implements IStorage {
  private detections: Map<string, Detection>;
  private recordings: Map<string, Recording>;
  private settings: Settings;

  constructor() {
    this.detections = new Map();
    this.recordings = new Map();
    this.settings = {
      id: randomUUID(),
      sensitivityLevel: 0.75,
      confidenceThreshold: 0.7,
      alertDistance: 500,
      audioEnabled: true,
      autoRecording: false,
      distanceAlerts: true,
      recordingQuality: "720p",
    };
  }

  async createDetection(insertDetection: InsertDetection): Promise<Detection> {
    const id = randomUUID();
    const detection: Detection = {
      ...insertDetection,
      id,
      timestamp: new Date(),
      verified: false,
    };
    this.detections.set(id, detection);
    return detection;
  }

  async getDetections(limit = 50): Promise<Detection[]> {
    const detections = Array.from(this.detections.values())
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
    return detections;
  }

  async getDetectionById(id: string): Promise<Detection | undefined> {
    return this.detections.get(id);
  }

  async deleteDetection(id: string): Promise<boolean> {
    return this.detections.delete(id);
  }

  async clearDetections(): Promise<boolean> {
    this.detections.clear();
    return true;
  }

  async createRecording(insertRecording: InsertRecording): Promise<Recording> {
    const id = randomUUID();
    const recording: Recording = {
      ...insertRecording,
      id,
      startTime: new Date(),
      detectionCount: 0,
      isEmergency: false,
    };
    this.recordings.set(id, recording);
    return recording;
  }

  async getRecordings(): Promise<Recording[]> {
    return Array.from(this.recordings.values())
      .sort((a, b) => b.startTime.getTime() - a.startTime.getTime());
  }

  async getRecordingById(id: string): Promise<Recording | undefined> {
    return this.recordings.get(id);
  }

  async updateRecording(id: string, updates: Partial<InsertRecording>): Promise<Recording | undefined> {
    const recording = this.recordings.get(id);
    if (!recording) return undefined;

    const updated = { ...recording, ...updates };
    this.recordings.set(id, updated);
    return updated;
  }

  async deleteRecording(id: string): Promise<boolean> {
    return this.recordings.delete(id);
  }

  async getSettings(): Promise<Settings> {
    return this.settings;
  }

  async updateSettings(updates: UpdateSettings): Promise<Settings> {
    this.settings = { ...this.settings, ...updates };
    return this.settings;
  }
}

export const storage = new MemStorage();
