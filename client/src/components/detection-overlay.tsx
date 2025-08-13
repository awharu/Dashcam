interface Detection {
  class: string;
  confidence: number;
  bbox: [number, number, number, number];
  distance?: number;
  vehicleType?: string;
  isNZPolice?: boolean;
  isSpeedCamera?: boolean;
}

interface DetectionOverlayProps {
  detections: Detection[];
}

export default function DetectionOverlay({ detections }: DetectionOverlayProps) {
  // Filter for NZ police vehicles and high-confidence detections
  const relevantDetections = detections.filter(d => 
    d.isNZPolice || d.confidence > 0.6
  );

  return (
    <div className="absolute inset-0 pointer-events-none">
      {relevantDetections.map((detection, index) => {
        const [x, y, width, height] = detection.bbox;
        const isNZPolice = detection.isNZPolice && !detection.isSpeedCamera;
        const isSpeedCamera = detection.isSpeedCamera;
        const isHighConfidence = detection.confidence > 0.8;
        
        // Determine vehicle label
        const vehicleLabel = detection.vehicleType === 'Mobile Speed Camera Van' ? '⚠️ SPEED CAMERA VAN' :
                           detection.vehicleType === 'Skoda Superb' ? 'NZ Police - Skoda' :
                           detection.vehicleType === 'Holden Commodore' ? 'NZ Police - Holden' :
                           isSpeedCamera ? '⚠️ Mobile Speed Camera' :
                           isNZPolice ? 'NZ Police Vehicle Detected' :
                           isHighConfidence ? 'Possible Police Vehicle' :
                           'Vehicle Detected';
        
        return (
          <div
            key={index}
            className={`absolute border-2 rounded-lg p-2 backdrop-blur-sm ${
              isSpeedCamera
                ? 'border-orange-500 bg-orange-900/40 animate-pulse'
                : isNZPolice 
                ? 'border-red-500 bg-red-900/30 animate-pulse' 
                : isHighConfidence
                ? 'border-status-alert bg-red-900/20'
                : 'border-status-warning bg-yellow-900/20'
            }`}
            style={{
              left: `${x}%`,
              top: `${y}%`,
              width: `${width}%`,
              height: `${height}%`,
            }}
            data-testid={`detection-box-${index}`}
          >
            <div className={`text-xs font-bold ${
              isSpeedCamera ? 'text-orange-100' :
              isNZPolice ? 'text-red-100' : 
              isHighConfidence ? 'text-white' : 'text-yellow-200'
            }`}>
              {vehicleLabel}
            </div>
            {detection.vehicleType && detection.vehicleType !== detection.class && !detection.vehicleType.includes('Speed Camera') && (
              <div className="text-xs text-blue-200 font-medium">
                {detection.vehicleType}
              </div>
            )}
            <div className={`text-xs ${
              isSpeedCamera ? 'text-orange-200' :
              isNZPolice ? 'text-red-200' :
              isHighConfidence ? 'text-red-200' : 'text-yellow-300'
            }`}>
              Confidence: {Math.round(detection.confidence * 100)}%
            </div>
            {detection.distance && (
              <div className={`text-xs ${
                isSpeedCamera ? 'text-orange-200' :
                isNZPolice ? 'text-red-200' :
                isHighConfidence ? 'text-red-200' : 'text-yellow-300'
              }`}>
                Distance: {Math.round(detection.distance)}m
              </div>
            )}
            {(isNZPolice || isSpeedCamera) && (
              <div className={`text-xs font-bold mt-1 ${
                isSpeedCamera ? 'text-orange-100' : 'text-red-100'
              }`}>
                {isSpeedCamera ? '📸 SPEED MONITORING' : '⚠️ ALERT'}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
