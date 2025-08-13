import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Detection, Settings, UpdateSettings } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

interface DetectionStatusProps {
  settings?: Settings;
}

export default function DetectionStatus({ settings }: DetectionStatusProps) {
  const queryClient = useQueryClient();
  const [currentDetection, setCurrentDetection] = useState<Detection | null>(null);

  const { data: detections = [] } = useQuery<Detection[]>({
    queryKey: ["/api/detections"],
    refetchInterval: 1000, // Refresh every second for real-time updates
  });

  const updateSettingsMutation = useMutation({
    mutationFn: async (updates: UpdateSettings) => {
      const res = await apiRequest("PATCH", "/api/settings", updates);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
    },
  });

  // Get the most recent detection
  const latestDetection = detections[0];
  const totalDetections = detections.length;
  const avgConfidence = detections.length > 0 
    ? Math.round(detections.reduce((sum, d) => sum + d.confidence, 0) / detections.length * 100)
    : 0;

  const toggleSetting = (setting: keyof UpdateSettings, currentValue: boolean) => {
    updateSettingsMutation.mutate({ [setting]: !currentValue });
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold">Detection Status</h2>

      {/* Current Detection Alert */}
      {latestDetection ? (
        <div className={`rounded-xl p-6 border ${
          (latestDetection as any).isSpeedCamera 
            ? 'bg-gradient-to-r from-orange-600 to-orange-700 border-orange-500'
            : 'bg-gradient-to-r from-red-600 to-red-700 border-red-500'
        }`}>
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
              <AlertTriangle className="text-white" size={32} />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-white">
                {(latestDetection as any).isSpeedCamera 
                  ? '📸 Mobile Speed Camera Detected' 
                  : 'NZ Police Vehicle Detected'}
              </h3>
              <p className={`text-sm ${
                (latestDetection as any).isSpeedCamera ? 'text-orange-100' : 'text-red-100'
              }`} data-testid="text-detection-distance">
                {latestDetection.distance ? `Estimated Distance: ${Math.round(latestDetection.distance)}m` : 'Distance: Calculating...'}
              </p>
              <p className={`text-sm ${
                (latestDetection as any).isSpeedCamera ? 'text-orange-100' : 'text-red-100'
              }`} data-testid="text-detection-time">
                Detected: {new Date(latestDetection.timestamp).toLocaleTimeString()}
              </p>
              {(latestDetection as any).vehicleType && (
                <p className={`text-sm ${
                  (latestDetection as any).isSpeedCamera ? 'text-orange-100' : 'text-red-100'
                }`}>
                  Type: {(latestDetection as any).vehicleType}
                </p>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-xl p-6 border border-green-500">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
              <AlertTriangle className="text-white" size={32} />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-white">All Clear</h3>
              <p className="text-green-100 text-sm">No police vehicles detected</p>
              <p className="text-green-100 text-sm">System monitoring active</p>
            </div>
          </div>
        </div>
      )}

      {/* Detection Metrics */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gray-700 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-status-alert" data-testid="text-total-detections">{totalDetections}</div>
          <div className="text-sm text-gray-300">Total Detections</div>
        </div>
        <div className="bg-gray-700 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-status-warning" data-testid="text-avg-confidence">{avgConfidence}%</div>
          <div className="text-sm text-gray-300">Avg Confidence</div>
        </div>
      </div>

      {/* System Controls */}
      {settings && (
        <div className="space-y-3">
          <div className="flex items-center justify-between p-4 bg-gray-700 rounded-xl">
            <span className="font-medium">Audio Alerts</span>
            <Button
              onClick={() => toggleSetting('audioEnabled', settings.audioEnabled)}
              className={`relative w-12 h-6 rounded-full transition-colors ${
                settings.audioEnabled ? 'bg-dashboard-blue' : 'bg-gray-600'
              }`}
              data-testid="button-toggle-audio"
            >
              <div className={`absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                settings.audioEnabled ? 'translate-x-5' : ''
              }`}></div>
            </Button>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-700 rounded-xl">
            <span className="font-medium">Auto Recording</span>
            <Button
              onClick={() => toggleSetting('autoRecording', settings.autoRecording)}
              className={`relative w-12 h-6 rounded-full transition-colors ${
                settings.autoRecording ? 'bg-dashboard-blue' : 'bg-gray-600'
              }`}
              data-testid="button-toggle-auto-record"
            >
              <div className={`absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                settings.autoRecording ? 'translate-x-5' : ''
              }`}></div>
            </Button>
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-700 rounded-xl">
            <span className="font-medium">Distance Alerts</span>
            <Button
              onClick={() => toggleSetting('distanceAlerts', settings.distanceAlerts)}
              className={`relative w-12 h-6 rounded-full transition-colors ${
                settings.distanceAlerts ? 'bg-dashboard-blue' : 'bg-gray-600'
              }`}
              data-testid="button-toggle-distance"
            >
              <div className={`absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                settings.distanceAlerts ? 'translate-x-5' : ''
              }`}></div>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
