import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Moon, Sun, Eye, EyeOff, Settings2 } from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

export interface NightVisionSettings {
  enabled: boolean;
  mode: 'auto' | 'night' | 'day' | 'enhanced';
  brightness: number;
  contrast: number;
  gamma: number;
  edgeEnhancement: boolean;
}

interface NightVisionToggleProps {
  settings: NightVisionSettings;
  onSettingsChange: (settings: NightVisionSettings) => void;
  isLowLight: boolean;
}

export default function NightVisionToggle({ 
  settings, 
  onSettingsChange,
  isLowLight 
}: NightVisionToggleProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleModeChange = (mode: NightVisionSettings['mode']) => {
    let newSettings = { ...settings, mode };
    
    // Apply preset settings based on mode
    switch (mode) {
      case 'night':
        newSettings = {
          ...newSettings,
          enabled: true,
          brightness: 40,
          contrast: 1.8,
          gamma: 0.5,
          edgeEnhancement: true
        };
        break;
      case 'enhanced':
        newSettings = {
          ...newSettings,
          enabled: true,
          brightness: 20,
          contrast: 1.5,
          gamma: 0.7,
          edgeEnhancement: true
        };
        break;
      case 'day':
        newSettings = {
          ...newSettings,
          enabled: false,
          brightness: 0,
          contrast: 1,
          gamma: 1,
          edgeEnhancement: false
        };
        break;
      case 'auto':
        // Auto mode will be handled by the parent component
        newSettings.enabled = isLowLight;
        break;
    }
    
    onSettingsChange(newSettings);
  };

  const getModeIcon = () => {
    switch (settings.mode) {
      case 'night':
        return <Moon className="h-4 w-4" />;
      case 'day':
        return <Sun className="h-4 w-4" />;
      case 'enhanced':
        return <Eye className="h-4 w-4" />;
      default:
        return isLowLight ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />;
    }
  };

  const getModeLabel = () => {
    switch (settings.mode) {
      case 'night':
        return 'Night Vision';
      case 'day':
        return 'Day Mode';
      case 'enhanced':
        return 'Enhanced';
      case 'auto':
        return isLowLight ? 'Auto (Night)' : 'Auto (Day)';
      default:
        return 'Auto';
    }
  };

  return (
    <div className="flex items-center gap-2">
      {/* Quick Toggle Button */}
      <Button
        onClick={() => {
          const modes: NightVisionSettings['mode'][] = ['auto', 'night', 'enhanced', 'day'];
          const currentIndex = modes.indexOf(settings.mode);
          const nextIndex = (currentIndex + 1) % modes.length;
          handleModeChange(modes[nextIndex]);
        }}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${
          settings.enabled 
            ? 'bg-green-600 hover:bg-green-700 text-white' 
            : 'bg-gray-600 hover:bg-gray-700 text-gray-200'
        }`}
        data-testid="button-night-vision-toggle"
      >
        {getModeIcon()}
        <span className="text-xs font-medium">{getModeLabel()}</span>
      </Button>

      {/* Advanced Settings */}
      <Popover>
        <PopoverTrigger asChild>
          <Button
            size="icon"
            variant="ghost"
            className="h-8 w-8"
            data-testid="button-night-vision-settings"
          >
            <Settings2 className="h-4 w-4" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80 bg-gray-800 border-gray-700 text-white">
          <div className="space-y-4">
            <div className="font-semibold text-sm">Night Vision Settings</div>
            
            {/* Mode Selection */}
            <div className="space-y-2">
              <Label className="text-xs text-gray-300">Mode</Label>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  size="sm"
                  variant={settings.mode === 'auto' ? 'default' : 'outline'}
                  onClick={() => handleModeChange('auto')}
                  className="text-xs"
                  data-testid="button-mode-auto"
                >
                  Auto
                </Button>
                <Button
                  size="sm"
                  variant={settings.mode === 'night' ? 'default' : 'outline'}
                  onClick={() => handleModeChange('night')}
                  className="text-xs"
                  data-testid="button-mode-night"
                >
                  Night
                </Button>
                <Button
                  size="sm"
                  variant={settings.mode === 'enhanced' ? 'default' : 'outline'}
                  onClick={() => handleModeChange('enhanced')}
                  className="text-xs"
                  data-testid="button-mode-enhanced"
                >
                  Enhanced
                </Button>
                <Button
                  size="sm"
                  variant={settings.mode === 'day' ? 'default' : 'outline'}
                  onClick={() => handleModeChange('day')}
                  className="text-xs"
                  data-testid="button-mode-day"
                >
                  Day
                </Button>
              </div>
            </div>

            {/* Low Light Indicator */}
            <div className="flex items-center justify-between py-2 px-3 bg-gray-700 rounded-lg">
              <span className="text-xs">Low Light Detected</span>
              <div className={`w-2 h-2 rounded-full ${isLowLight ? 'bg-yellow-400 animate-pulse' : 'bg-gray-500'}`} />
            </div>

            {/* Advanced Controls */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label htmlFor="edge-enhancement" className="text-xs">Edge Enhancement</Label>
                <Switch
                  id="edge-enhancement"
                  checked={settings.edgeEnhancement}
                  onCheckedChange={(checked) => 
                    onSettingsChange({ ...settings, edgeEnhancement: checked })
                  }
                  data-testid="switch-edge-enhancement"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between">
                  <Label className="text-xs">Brightness</Label>
                  <span className="text-xs text-gray-400">{settings.brightness}</span>
                </div>
                <Slider
                  value={[settings.brightness]}
                  onValueChange={([value]) => 
                    onSettingsChange({ ...settings, brightness: value })
                  }
                  min={-50}
                  max={50}
                  step={5}
                  className="w-full"
                  data-testid="slider-brightness"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between">
                  <Label className="text-xs">Contrast</Label>
                  <span className="text-xs text-gray-400">{settings.contrast.toFixed(1)}</span>
                </div>
                <Slider
                  value={[settings.contrast * 10]}
                  onValueChange={([value]) => 
                    onSettingsChange({ ...settings, contrast: value / 10 })
                  }
                  min={5}
                  max={30}
                  step={1}
                  className="w-full"
                  data-testid="slider-contrast"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between">
                  <Label className="text-xs">Gamma</Label>
                  <span className="text-xs text-gray-400">{settings.gamma.toFixed(1)}</span>
                </div>
                <Slider
                  value={[settings.gamma * 10]}
                  onValueChange={([value]) => 
                    onSettingsChange({ ...settings, gamma: value / 10 })
                  }
                  min={3}
                  max={20}
                  step={1}
                  className="w-full"
                  data-testid="slider-gamma"
                />
              </div>
            </div>

            {/* Status Info */}
            <div className="text-xs text-gray-400 bg-gray-900 p-2 rounded">
              {settings.mode === 'auto' && (
                <p>Auto mode adjusts settings based on ambient light conditions.</p>
              )}
              {settings.mode === 'night' && (
                <p>Night vision mode with green tint for maximum low-light visibility.</p>
              )}
              {settings.mode === 'enhanced' && (
                <p>Enhanced mode for moderate low-light conditions.</p>
              )}
              {settings.mode === 'day' && (
                <p>Normal day mode with no enhancements.</p>
              )}
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}