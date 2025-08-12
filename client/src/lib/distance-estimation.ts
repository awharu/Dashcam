// Distance estimation based on object size in the frame
// This is a simplified implementation - real-world accuracy would require camera calibration

interface VehicleDimensions {
  averageLength: number; // meters
  averageWidth: number;  // meters
  averageHeight: number; // meters
}

// Average dimensions for different vehicle types
const VEHICLE_DIMENSIONS: Record<string, VehicleDimensions> = {
  car: {
    averageLength: 4.5,
    averageWidth: 1.8,
    averageHeight: 1.5,
  },
  truck: {
    averageLength: 8.0,
    averageWidth: 2.5,
    averageHeight: 3.0,
  },
  bus: {
    averageLength: 12.0,
    averageWidth: 2.5,
    averageHeight: 3.5,
  },
};

// Camera parameters (these would ideally be calibrated for specific camera)
const CAMERA_PARAMS = {
  focalLength: 800, // pixels (estimated for typical webcam/dashcam)
  sensorWidth: 6.17, // mm (typical smartphone camera sensor width)
  imageWidth: 1280, // pixels
  imageHeight: 720, // pixels
};

export function estimateDistance(
  objectWidth: number,
  objectHeight: number,
  frameWidth: number,
  frameHeight: number,
  vehicleType: string = 'car'
): number {
  const vehicleDims = VEHICLE_DIMENSIONS[vehicleType] || VEHICLE_DIMENSIONS.car;
  
  // Convert pixel dimensions to relative size
  const relativeWidth = objectWidth / frameWidth;
  const relativeHeight = objectHeight / frameHeight;
  
  // Use the larger dimension for more stable estimation
  const useWidth = relativeWidth > relativeHeight;
  
  if (useWidth) {
    // Distance estimation using width
    const realWorldWidth = vehicleDims.averageWidth;
    const focalLengthPixels = CAMERA_PARAMS.focalLength * (frameWidth / CAMERA_PARAMS.imageWidth);
    const distance = (realWorldWidth * focalLengthPixels) / objectWidth;
    return Math.max(distance, 5); // Minimum 5 meters
  } else {
    // Distance estimation using height
    const realWorldHeight = vehicleDims.averageHeight;
    const focalLengthPixels = CAMERA_PARAMS.focalLength * (frameHeight / CAMERA_PARAMS.imageHeight);
    const distance = (realWorldHeight * focalLengthPixels) / objectHeight;
    return Math.max(distance, 5); // Minimum 5 meters
  }
}

// Enhanced distance estimation using perspective and road geometry
export function estimateDistanceWithPerspective(
  objectBbox: [number, number, number, number],
  frameWidth: number,
  frameHeight: number,
  vehicleType: string = 'car'
): number {
  const [x, y, width, height] = objectBbox;
  
  // Basic distance from object size
  const basicDistance = estimateDistance(width, height, frameWidth, frameHeight, vehicleType);
  
  // Perspective correction based on vertical position
  // Objects lower in the frame are typically closer
  const centerY = y + height / 2;
  const relativeY = centerY / frameHeight;
  
  // Perspective factor: objects in upper part of frame are further
  // This assumes the camera is mounted looking forward at road level
  const perspectiveFactor = 0.5 + (relativeY * 1.5); // 0.5x to 2x multiplier
  
  const correctedDistance = basicDistance / perspectiveFactor;
  
  // Apply reasonable bounds
  return Math.max(Math.min(correctedDistance, 1000), 5); // 5m to 1000m range
}

// Estimate relative speed based on object size change over time
export class SpeedEstimator {
  private previousMeasurements: Array<{
    timestamp: number;
    distance: number;
    bbox: [number, number, number, number];
  }> = [];
  
  private readonly maxHistory = 5;
  private readonly minTimeInterval = 100; // ms
  
  estimateSpeed(
    currentBbox: [number, number, number, number],
    frameWidth: number,
    frameHeight: number,
    vehicleType: string = 'car'
  ): number | null {
    const currentTime = Date.now();
    const currentDistance = estimateDistanceWithPerspective(
      currentBbox,
      frameWidth,
      frameHeight,
      vehicleType
    );
    
    // Add current measurement
    this.previousMeasurements.push({
      timestamp: currentTime,
      distance: currentDistance,
      bbox: currentBbox,
    });
    
    // Keep only recent measurements
    if (this.previousMeasurements.length > this.maxHistory) {
      this.previousMeasurements.shift();
    }
    
    // Need at least 2 measurements for speed calculation
    if (this.previousMeasurements.length < 2) {
      return null;
    }
    
    const oldest = this.previousMeasurements[0];
    const newest = this.previousMeasurements[this.previousMeasurements.length - 1];
    
    const timeDiff = newest.timestamp - oldest.timestamp;
    
    // Need sufficient time interval for reliable measurement
    if (timeDiff < this.minTimeInterval) {
      return null;
    }
    
    const distanceChange = oldest.distance - newest.distance; // Positive if approaching
    const timeSeconds = timeDiff / 1000;
    const speed = distanceChange / timeSeconds; // m/s
    
    // Convert to km/h and return
    return speed * 3.6;
  }
  
  reset(): void {
    this.previousMeasurements = [];
  }
}

// Calculate time to collision based on current speed and distance
export function calculateTimeToCollision(
  distance: number,
  relativeSpeed: number // km/h, positive if approaching
): number | null {
  if (relativeSpeed <= 0) {
    return null; // Not approaching or moving away
  }
  
  const speedMps = relativeSpeed / 3.6; // Convert to m/s
  return distance / speedMps; // seconds
}

// Determine alert level based on distance and speed
export function getAlertLevel(
  distance: number,
  relativeSpeed?: number
): 'safe' | 'warning' | 'alert' | 'critical' {
  if (distance > 500) return 'safe';
  
  if (relativeSpeed && relativeSpeed > 0) {
    const timeToCollision = calculateTimeToCollision(distance, relativeSpeed);
    
    if (timeToCollision && timeToCollision < 5) return 'critical';
    if (timeToCollision && timeToCollision < 10) return 'alert';
  }
  
  if (distance < 100) return 'alert';
  if (distance < 300) return 'warning';
  
  return 'safe';
}
