interface Detection {
  class: string;
  confidence: number;
  bbox: [number, number, number, number];
  distance?: number;
}

interface DetectionOverlayProps {
  detections: Detection[];
}

export default function DetectionOverlay({ detections }: DetectionOverlayProps) {
  const policeDetections = detections.filter(d => 
    d.class === 'car' && d.confidence > 0.5 // We'll enhance this logic to specifically detect police cars
  );

  return (
    <div className="absolute inset-0 pointer-events-none">
      {policeDetections.map((detection, index) => {
        const [x, y, width, height] = detection.bbox;
        const isHighConfidence = detection.confidence > 0.8;
        
        return (
          <div
            key={index}
            className={`absolute border-2 rounded-lg p-2 backdrop-blur-sm ${
              isHighConfidence 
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
            <div className={`text-xs font-medium ${
              isHighConfidence ? 'text-white' : 'text-yellow-200'
            }`}>
              {isHighConfidence ? 'Police Vehicle Detected' : 'Possible Police Vehicle'}
            </div>
            <div className={`text-xs ${
              isHighConfidence ? 'text-red-200' : 'text-yellow-300'
            }`}>
              Confidence: {Math.round(detection.confidence * 100)}%
            </div>
            {detection.distance && (
              <div className={`text-xs ${
                isHighConfidence ? 'text-red-200' : 'text-yellow-300'
              }`}>
                Distance: {Math.round(detection.distance)}m
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
