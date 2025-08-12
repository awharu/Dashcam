import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Detection } from "@shared/schema";

interface PerformanceMetrics {
  fps: number;
  latency: number;
  accuracy: number;
  storageUsed: number;
  storageTotal: number;
}

export default function SystemPerformance() {
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    fps: 0,
    latency: 0,
    accuracy: 0,
    storageUsed: 0,
    storageTotal: 16 * 1024 * 1024 * 1024, // 16GB in bytes
  });

  const { data: detections = [] } = useQuery<Detection[]>({
    queryKey: ["/api/detections"],
  });

  useEffect(() => {
    // Simulate real-time performance metrics
    const interval = setInterval(() => {
      setMetrics(prev => ({
        ...prev,
        fps: 20 + Math.random() * 10, // 20-30 FPS
        latency: 50 + Math.random() * 50, // 50-100ms
        accuracy: 90 + Math.random() * 8, // 90-98%
        storageUsed: Math.min(prev.storageUsed + Math.random() * 1024 * 1024, prev.storageTotal), // Gradually increase storage
      }));
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const storagePercentage = (metrics.storageUsed / metrics.storageTotal) * 100;
  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const getSystemStatus = () => {
    const cameraOk = true; // This would be determined by camera hook
    const aiModelLoaded = true; // This would be determined by object detection hook
    const gpsSignal = Math.random() > 0.3; // Simulate GPS signal strength
    const storageOk = storagePercentage < 80;

    return { cameraOk, aiModelLoaded, gpsSignal, storageOk };
  };

  const status = getSystemStatus();

  return (
    <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
      <h3 className="text-lg font-semibold mb-4">System Performance</h3>

      <div className="space-y-4">
        {/* Processing Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-status-safe" data-testid="text-fps">
              {Math.round(metrics.fps)}
            </div>
            <div className="text-sm text-gray-400">FPS</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-dashboard-blue" data-testid="text-latency">
              {Math.round(metrics.latency)}ms
            </div>
            <div className="text-sm text-gray-400">Latency</div>
          </div>
        </div>

        {/* Model Accuracy */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Model Accuracy</span>
            <span data-testid="text-accuracy">{metrics.accuracy.toFixed(1)}%</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div 
              className="bg-status-safe h-2 rounded-full transition-all duration-300"
              style={{ width: `${metrics.accuracy}%` }}
            ></div>
          </div>
        </div>

        {/* Storage Usage */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Storage Used</span>
            <span data-testid="text-storage">
              {formatBytes(metrics.storageUsed)} / {formatBytes(metrics.storageTotal)}
            </span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div 
              className={`h-2 rounded-full transition-all duration-300 ${
                storagePercentage > 80 ? 'bg-status-alert' : 'bg-dashboard-blue'
              }`}
              style={{ width: `${Math.min(storagePercentage, 100)}%` }}
            ></div>
          </div>
        </div>

        {/* System Status Indicators */}
        <div className="grid grid-cols-2 gap-3 mt-4">
          <div className="flex items-center space-x-2 text-sm">
            <div className={`w-2 h-2 rounded-full ${status.cameraOk ? 'bg-status-safe' : 'bg-status-alert'}`}></div>
            <span className="text-gray-300" data-testid="status-camera">Camera {status.cameraOk ? 'OK' : 'Error'}</span>
          </div>
          <div className="flex items-center space-x-2 text-sm">
            <div className={`w-2 h-2 rounded-full ${status.aiModelLoaded ? 'bg-status-safe' : 'bg-status-alert'}`}></div>
            <span className="text-gray-300" data-testid="status-ai">AI Model {status.aiModelLoaded ? 'Loaded' : 'Error'}</span>
          </div>
          <div className="flex items-center space-x-2 text-sm">
            <div className={`w-2 h-2 rounded-full ${status.gpsSignal ? 'bg-status-safe' : 'bg-status-warning'}`}></div>
            <span className="text-gray-300" data-testid="status-gps">GPS Signal {status.gpsSignal ? 'Strong' : 'Weak'}</span>
          </div>
          <div className="flex items-center space-x-2 text-sm">
            <div className={`w-2 h-2 rounded-full ${status.storageOk ? 'bg-status-safe' : 'bg-status-warning'}`}></div>
            <span className="text-gray-300" data-testid="status-storage">Storage {status.storageOk ? 'OK' : 'Low'}</span>
          </div>
        </div>

        {/* Detection Count */}
        <div className="mt-4 p-3 bg-gray-700 rounded-lg">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">Total Detections</span>
            <span className="text-lg font-bold text-dashboard-blue" data-testid="text-detection-count">
              {detections.length}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
