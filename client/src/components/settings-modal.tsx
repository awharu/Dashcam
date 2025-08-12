import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Settings, UpdateSettings } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings?: Settings;
}

export default function SettingsModal({ isOpen, onClose, settings }: SettingsModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    sensitivityLevel: 75,
    confidenceThreshold: 70,
    alertDistance: 500,
    recordingQuality: "720p",
  });

  useEffect(() => {
    if (settings) {
      setFormData({
        sensitivityLevel: Math.round(settings.sensitivityLevel * 100),
        confidenceThreshold: Math.round(settings.confidenceThreshold * 100),
        alertDistance: settings.alertDistance,
        recordingQuality: settings.recordingQuality,
      });
    }
  }, [settings]);

  const updateSettingsMutation = useMutation({
    mutationFn: async (updates: UpdateSettings) => {
      const res = await apiRequest("PATCH", "/api/settings", updates);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      toast({
        title: "Settings Updated",
        description: "Your settings have been saved successfully.",
      });
      onClose();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update settings. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    const updates: UpdateSettings = {
      sensitivityLevel: formData.sensitivityLevel / 100,
      confidenceThreshold: formData.confidenceThreshold / 100,
      alertDistance: formData.alertDistance,
      recordingQuality: formData.recordingQuality,
    };
    updateSettingsMutation.mutate(updates);
  };

  const handleReset = () => {
    setFormData({
      sensitivityLevel: 75,
      confidenceThreshold: 70,
      alertDistance: 500,
      recordingQuality: "720p",
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-gray-800 border-gray-700 text-white max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Advanced Settings</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 mt-6">
          {/* Detection Sensitivity */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">
              Detection Sensitivity: {formData.sensitivityLevel}%
            </Label>
            <Slider
              value={[formData.sensitivityLevel]}
              onValueChange={(value) => setFormData(prev => ({ ...prev, sensitivityLevel: value[0] }))}
              min={0}
              max={100}
              step={5}
              className="w-full"
              data-testid="slider-sensitivity"
            />
            <p className="text-xs text-gray-400">
              Higher sensitivity detects more potential vehicles but may increase false positives
            </p>
          </div>

          {/* Minimum Confidence */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">
              Minimum Confidence Threshold: {formData.confidenceThreshold}%
            </Label>
            <Slider
              value={[formData.confidenceThreshold]}
              onValueChange={(value) => setFormData(prev => ({ ...prev, confidenceThreshold: value[0] }))}
              min={0}
              max={100}
              step={5}
              className="w-full"
              data-testid="slider-confidence"
            />
            <p className="text-xs text-gray-400">
              Minimum confidence level required to trigger an alert
            </p>
          </div>

          {/* Alert Distance */}
          <div className="space-y-2">
            <Label htmlFor="alertDistance" className="text-sm font-medium">
              Alert Distance (meters)
            </Label>
            <Input
              id="alertDistance"
              type="number"
              value={formData.alertDistance}
              onChange={(e) => setFormData(prev => ({ ...prev, alertDistance: parseInt(e.target.value) || 500 }))}
              min={50}
              max={2000}
              step={50}
              className="bg-gray-700 border-gray-600 text-white"
              data-testid="input-alert-distance"
            />
            <p className="text-xs text-gray-400">
              Maximum distance for alerts (50-2000 meters)
            </p>
          </div>

          {/* Recording Quality */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Recording Quality</Label>
            <Select
              value={formData.recordingQuality}
              onValueChange={(value) => setFormData(prev => ({ ...prev, recordingQuality: value }))}
            >
              <SelectTrigger className="bg-gray-700 border-gray-600 text-white" data-testid="select-recording-quality">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-gray-700 border-gray-600">
                <SelectItem value="480p">480p (Storage Saver)</SelectItem>
                <SelectItem value="720p">720p (Recommended)</SelectItem>
                <SelectItem value="1080p">1080p (High Quality)</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-gray-400">
              Higher quality uses more storage space
            </p>
          </div>
        </div>

        <div className="flex justify-end space-x-3 mt-8">
          <Button
            onClick={handleReset}
            variant="outline"
            className="bg-gray-700 border-gray-600 hover:bg-gray-600 text-white"
            data-testid="button-reset-settings"
          >
            Reset to Defaults
          </Button>
          <Button
            onClick={handleSave}
            disabled={updateSettingsMutation.isPending}
            className="bg-dashboard-blue hover:bg-blue-700"
            data-testid="button-save-settings"
          >
            {updateSettingsMutation.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
