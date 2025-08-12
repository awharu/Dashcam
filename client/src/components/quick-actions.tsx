import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Video, Crosshair, Download, SlidersHorizontal } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface QuickActionsProps {
  onToggleRecording: () => void;
  onOpenSettings: () => void;
  isRecording: boolean;
}

export default function QuickActions({ onToggleRecording, onOpenSettings, isRecording }: QuickActionsProps) {
  const { toast } = useToast();

  const exportDataMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("GET", "/api/detections");
      return res.json();
    },
    onSuccess: (data) => {
      // Create and download JSON file
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `detections-${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      URL.revokeObjectURL(url);
      
      toast({
        title: "Data Exported",
        description: "Detection data has been exported successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Export Failed",
        description: "Failed to export data. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleEmergencyRecord = () => {
    if (!isRecording) {
      onToggleRecording();
    }
    toast({
      title: "Emergency Recording Started",
      description: "High-priority recording is now active.",
    });
  };

  const handleCalibrateCamera = () => {
    toast({
      title: "Camera Calibration",
      description: "Camera calibration process initiated.",
    });
    // TODO: Implement camera calibration logic
  };

  const handleExportData = () => {
    exportDataMutation.mutate();
  };

  return (
    <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
      <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Button
          onClick={handleEmergencyRecord}
          className="flex flex-col items-center space-y-2 p-4 bg-red-600 hover:bg-red-700 rounded-xl transition-colors h-auto"
          data-testid="button-emergency-record"
        >
          <Video size={24} />
          <span className="text-sm font-medium">Emergency Record</span>
        </Button>

        <Button
          onClick={handleCalibrateCamera}
          className="flex flex-col items-center space-y-2 p-4 bg-dashboard-blue hover:bg-blue-700 rounded-xl transition-colors h-auto"
          data-testid="button-calibrate-camera"
        >
          <Crosshair size={24} />
          <span className="text-sm font-medium">Calibrate Camera</span>
        </Button>

        <Button
          onClick={handleExportData}
          disabled={exportDataMutation.isPending}
          className="flex flex-col items-center space-y-2 p-4 bg-gray-700 hover:bg-gray-600 rounded-xl transition-colors h-auto"
          data-testid="button-export-data"
        >
          <Download size={24} />
          <span className="text-sm font-medium">
            {exportDataMutation.isPending ? "Exporting..." : "Export Data"}
          </span>
        </Button>

        <Button
          onClick={onOpenSettings}
          className="flex flex-col items-center space-y-2 p-4 bg-gray-700 hover:bg-gray-600 rounded-xl transition-colors h-auto"
          data-testid="button-view-settings"
        >
          <SlidersHorizontal size={24} />
          <span className="text-sm font-medium">Advanced Settings</span>
        </Button>
      </div>
    </div>
  );
}
