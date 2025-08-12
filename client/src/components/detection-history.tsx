import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Detection } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Play, Trash2 } from "lucide-react";

export default function DetectionHistory() {
  const queryClient = useQueryClient();

  const { data: detections = [], isLoading } = useQuery<Detection[]>({
    queryKey: ["/api/detections"],
    refetchInterval: 5000, // Refresh every 5 seconds
  });

  const clearHistoryMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", "/api/detections");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/detections"] });
    },
  });

  const deleteDetectionMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/detections/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/detections"] });
    },
  });

  const getStatusColor = (confidence: number) => {
    if (confidence >= 0.8) return 'bg-status-alert';
    if (confidence >= 0.6) return 'bg-status-warning';
    return 'bg-status-safe';
  };

  const getStatusText = (confidence: number) => {
    if (confidence >= 0.8) return 'Police Vehicle';
    if (confidence >= 0.6) return 'Possible Police Vehicle';
    return 'False Positive';
  };

  if (isLoading) {
    return (
      <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
        <h3 className="text-lg font-semibold mb-4">Recent Detections</h3>
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex items-center space-x-3 p-3 bg-gray-700 rounded-lg animate-pulse">
              <div className="w-2 h-2 bg-gray-600 rounded-full"></div>
              <div className="flex-1">
                <div className="h-4 bg-gray-600 rounded w-24 mb-1"></div>
                <div className="h-3 bg-gray-600 rounded w-16"></div>
              </div>
              <div className="text-right">
                <div className="h-4 bg-gray-600 rounded w-12 mb-1"></div>
                <div className="h-3 bg-gray-600 rounded w-8"></div>
              </div>
              <div className="w-8 h-8 bg-gray-600 rounded-lg"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Recent Detections</h3>
        <Button
          onClick={() => clearHistoryMutation.mutate()}
          disabled={clearHistoryMutation.isPending || detections.length === 0}
          className="text-sm text-dashboard-blue hover:text-blue-400 transition-colors bg-transparent hover:bg-gray-700 px-3 py-1"
          data-testid="button-clear-history"
        >
          Clear History
        </Button>
      </div>

      <div className="space-y-3">
        {detections.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <p>No detections recorded yet</p>
            <p className="text-sm mt-1">Detection history will appear here</p>
          </div>
        ) : (
          detections.slice(0, 10).map((detection) => (
            <div key={detection.id} className="flex items-center space-x-3 p-3 bg-gray-700 rounded-lg" data-testid={`detection-item-${detection.id}`}>
              <div className={`w-2 h-2 rounded-full ${getStatusColor(detection.confidence)}`}></div>
              <div className="flex-1">
                <div className="text-sm font-medium">{getStatusText(detection.confidence)}</div>
                <div className="text-xs text-gray-400">
                  {new Date(detection.timestamp).toLocaleTimeString()}
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm text-gray-300" data-testid={`confidence-${detection.id}`}>
                  {Math.round(detection.confidence * 100)}%
                </div>
                <div className="text-xs text-gray-400" data-testid={`distance-${detection.id}`}>
                  {detection.distance ? `${Math.round(detection.distance)}m` : '--'}
                </div>
              </div>
              <Button
                onClick={() => deleteDetectionMutation.mutate(detection.id)}
                disabled={deleteDetectionMutation.isPending}
                size="sm"
                className="w-8 h-8 bg-gray-600 hover:bg-gray-500 rounded-lg flex items-center justify-center transition-colors p-0"
                data-testid={`button-delete-${detection.id}`}
              >
                <Trash2 size={12} />
              </Button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
