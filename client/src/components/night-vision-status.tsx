import { Moon, Sun, Eye, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

interface NightVisionStatusProps {
  isLowLight: boolean;
  nightVisionEnabled: boolean;
  mode: 'auto' | 'night' | 'day' | 'enhanced';
  brightness: number;
  contrast: number;
}

export default function NightVisionStatus({
  isLowLight,
  nightVisionEnabled,
  mode,
  brightness,
  contrast
}: NightVisionStatusProps) {
  const getAmbientLight = () => {
    if (isLowLight) return { level: 20, label: 'Low Light', color: 'text-yellow-400' };
    return { level: 80, label: 'Normal Light', color: 'text-green-400' };
  };

  const ambient = getAmbientLight();

  return (
    <Card className="bg-gray-800 border-gray-700">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium flex items-center justify-between">
          <span>Night Vision Status</span>
          {nightVisionEnabled ? (
            <Moon className="h-4 w-4 text-green-400" />
          ) : (
            <Sun className="h-4 w-4 text-gray-400" />
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Ambient Light Level */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-gray-400">Ambient Light</span>
            <span className={ambient.color}>{ambient.label}</span>
          </div>
          <Progress value={ambient.level} className="h-1" />
        </div>

        {/* Mode Status */}
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-400">Mode</span>
          <div className="flex items-center gap-1">
            {mode === 'auto' && <Eye className="h-3 w-3" />}
            <span className="text-gray-200 capitalize">{mode}</span>
          </div>
        </div>

        {/* Enhancement Status */}
        {nightVisionEnabled && (
          <>
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-400">Brightness</span>
              <span className="text-gray-200">{brightness > 0 ? '+' : ''}{brightness}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-400">Contrast</span>
              <span className="text-gray-200">{contrast.toFixed(1)}x</span>
            </div>
          </>
        )}

        {/* Low Light Warning */}
        {isLowLight && !nightVisionEnabled && mode !== 'auto' && (
          <div className="flex items-center gap-2 p-2 bg-yellow-900/20 border border-yellow-700 rounded text-xs">
            <AlertTriangle className="h-3 w-3 text-yellow-400" />
            <span className="text-yellow-300">Low light detected - consider enabling night vision</span>
          </div>
        )}

        {/* Status Indicator */}
        <div className="flex items-center justify-between pt-2 border-t border-gray-700">
          <span className="text-xs text-gray-400">Enhancement</span>
          <div className="flex items-center gap-1">
            <div className={`w-2 h-2 rounded-full ${
              nightVisionEnabled ? 'bg-green-400 animate-pulse' : 'bg-gray-500'
            }`} />
            <span className="text-xs text-gray-200">
              {nightVisionEnabled ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}