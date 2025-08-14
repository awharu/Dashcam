import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Settings } from "@shared/schema";
import VideoFeed from "@/components/video-feed";
import DetectionStatus from "@/components/detection-status";
import DetectionHistory from "@/components/detection-history";
import SystemPerformance from "@/components/system-performance";
import SettingsModal from "@/components/settings-modal";
import QuickActions from "@/components/quick-actions";
import InstallButton from "@/components/install-button";
import MobileControls from "@/components/mobile-controls";
import { Button } from "@/components/ui/button";
import { Shield, Settings as SettingsIcon, Circle } from "lucide-react";

export default function Dashboard() {
  const [isRecording, setIsRecording] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const { data: settings } = useQuery<Settings>({
    queryKey: ["/api/settings"],
  });

  const toggleRecording = () => {
    setIsRecording(!isRecording);
  };

  return (
    <div className="min-h-screen bg-dashboard-dark text-white">
      {/* Header */}
      <header className="bg-gray-900 border-b border-gray-700 px-4 py-3">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-dashboard-blue rounded-lg flex items-center justify-center">
              <Shield className="text-white" size={20} />
            </div>
            <div>
              <h1 className="text-lg font-semibold">NZ Police & Speed Camera Detection</h1>
              <p className="text-sm text-gray-400">Detects Police Vehicles & Mobile Speed Camera Vans</p>
            </div>
          </div>
          <div className="flex items-center space-x-2 sm:space-x-4">
            <InstallButton />
            <Button
              onClick={toggleRecording}
              className={`flex items-center space-x-2 px-3 sm:px-4 py-2 ${
                isRecording ? 'bg-red-600 hover:bg-red-700' : 'bg-gray-600 hover:bg-gray-700'
              } rounded-lg transition-colors`}
              data-testid="button-toggle-recording"
            >
              <Circle className={`${isRecording ? 'text-red-200' : 'text-gray-300'}`} size={16} />
              <span className="hidden sm:inline">{isRecording ? 'Recording' : 'Start Recording'}</span>
            </Button>
            <Button
              onClick={() => setShowSettings(true)}
              className="w-10 h-10 bg-gray-800 hover:bg-gray-700 rounded-lg flex items-center justify-center transition-colors"
              size="icon"
              data-testid="button-open-settings"
            >
              <SettingsIcon className="text-gray-300" size={16} />
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 space-y-6">
        {/* Main Status Card */}
        <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <VideoFeed isRecording={isRecording} settings={settings} />
            <DetectionStatus settings={settings} />
          </div>
        </div>

        {/* History and Analytics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <DetectionHistory />
          <SystemPerformance />
        </div>

        {/* Quick Actions */}
        <QuickActions 
          onToggleRecording={toggleRecording}
          onOpenSettings={() => setShowSettings(true)}
          isRecording={isRecording}
        />
      </main>

      {/* Settings Modal */}
      <SettingsModal 
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        settings={settings}
      />

      {/* Mobile Controls for Android */}
      <MobileControls />
    </div>
  );
}
