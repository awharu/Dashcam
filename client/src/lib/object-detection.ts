// TensorFlow.js and COCO-SSD model for object detection
let model: any = null;

export async function loadModel() {
  if (model) return model;

  try {
    // Dynamically import TensorFlow.js to avoid SSR issues
    const tf = await import('@tensorflow/tfjs');
    const cocoSsd = await import('@tensorflow-models/coco-ssd');
    
    // Set backend to webgl for better performance
    await tf.setBackend('webgl');
    
    console.log('Loading COCO-SSD model...');
    model = await cocoSsd.load({
      base: 'mobilenet_v2', // Good balance between speed and accuracy
      modelUrl: undefined, // Use default CDN
    });
    
    console.log('COCO-SSD model loaded successfully');
    return model;
  } catch (error) {
    console.error('Failed to load TensorFlow.js model:', error);
    throw new Error('Failed to initialize object detection model');
  }
}

export interface Prediction {
  bbox: [number, number, number, number]; // [x, y, width, height]
  class: string;
  score: number;
}

export async function detectObjects(video: HTMLVideoElement): Promise<Prediction[]> {
  if (!model) {
    throw new Error('Model not loaded');
  }

  try {
    // Run inference on the video element
    const predictions = await model.detect(video);
    
    // Convert to our prediction format
    return predictions.map((pred: any) => ({
      bbox: pred.bbox,
      class: pred.class,
      score: pred.score,
    }));
  } catch (error) {
    console.error('Object detection failed:', error);
    return [];
  }
}

// Enhanced NZ police vehicle detection (Skoda and Holden)
export function classifyPoliceVehicle(prediction: Prediction, videoElement: HTMLVideoElement): number {
  const baseConfidence = prediction.score;
  let policeConfidence = 0;

  // Basic vehicle type check
  if (['car', 'truck'].includes(prediction.class)) {
    policeConfidence += 0.3;
  }

  // NZ Police vehicle characteristics
  const [x, y, width, height] = prediction.bbox;
  const aspectRatio = width / height;
  
  // Skoda Superb and Holden Commodore aspect ratios (sedan/wagon profiles)
  if (aspectRatio >= 1.6 && aspectRatio <= 2.3) {
    policeConfidence += 0.25; // Higher weight for NZ police vehicle proportions
  }

  // Position-based heuristics (police cars often on road)
  const videoWidth = videoElement.videoWidth;
  const videoHeight = videoElement.videoHeight;
  const centerY = y + height / 2;
  
  // Check if vehicle is in the lower portion of the frame (on road)
  if (centerY > videoHeight * 0.4) {
    policeConfidence += 0.2;
  }

  // Size check for Skoda/Holden (medium to large sedans)
  const relativeSize = (width * height) / (videoWidth * videoHeight);
  if (relativeSize > 0.02 && relativeSize < 0.25) {
    policeConfidence += 0.15; // NZ police vehicles are typically larger sedans
  }

  // Additional confidence for vehicles in typical patrol positions
  const centerX = x + width / 2;
  const isInLane = (centerX > videoWidth * 0.2 && centerX < videoWidth * 0.8);
  if (isInLane) {
    policeConfidence += 0.1;
  }

  // Combine base detection confidence with police-specific heuristics
  return Math.min(baseConfidence * (1 + policeConfidence), 1.0);
}

// NZ Police color detection (blue/yellow checkered pattern)
export async function analyzeVehicleColors(
  video: HTMLVideoElement,
  bbox: [number, number, number, number]
): Promise<{ hasPoliceColors: boolean; hasLightBar: boolean; vehicleType?: string; isSpeedCamera?: boolean }> {
  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return { hasPoliceColors: false, hasLightBar: false };

    const [x, y, width, height] = bbox;
    canvas.width = width;
    canvas.height = height;

    // Extract the vehicle region
    ctx.drawImage(video, x, y, width, height, 0, 0, width, height);
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;

    let bluePixels = 0;
    let yellowPixels = 0;
    let whitePixels = 0;
    let totalPixels = data.length / 4;
    let brightPixelsOnTop = 0;
    const topRegionHeight = height * 0.2; // Top 20% of vehicle

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const pixelIndex = i / 4;
      const pixelY = Math.floor(pixelIndex / width);

      // Check for NZ Police blue (bright blue)
      const isBlueish = b > 120 && b > r * 1.3 && b > g * 1.2;
      
      // Check for NZ Police yellow/fluorescent
      const isYellowish = r > 180 && g > 150 && b < 100;
      
      // Check for white (base color of many NZ police vehicles)
      const isWhitish = r > 200 && g > 200 && b > 200;
      
      if (isBlueish) bluePixels++;
      if (isYellowish) yellowPixels++;
      if (isWhitish) whitePixels++;

      // Check for bright pixels in top region (light bar)
      if (pixelY < topRegionHeight) {
        const brightness = (r + g + b) / 3;
        if (brightness > 180) {
          brightPixelsOnTop++;
        }
      }
    }

    const blueRatio = bluePixels / totalPixels;
    const yellowRatio = yellowPixels / totalPixels;
    const whiteRatio = whitePixels / totalPixels;
    
    // NZ Police vehicles typically have blue/yellow checkered pattern or white with markings
    const hasPoliceColors = (blueRatio > 0.05 && yellowRatio > 0.02) || 
                           (whiteRatio > 0.4 && (blueRatio > 0.02 || yellowRatio > 0.01));

    const topPixels = width * topRegionHeight;
    const brightRatio = brightPixelsOnTop / topPixels;
    const hasLightBar = brightRatio > 0.1; // 10% bright pixels on top

    // Check for mobile speed camera van characteristics
    // These are typically white vans with minimal markings
    const isSpeedCamera = whiteRatio > 0.6 && height > width * 0.5 && 
                         (blueRatio < 0.02 || yellowRatio < 0.01);

    // Determine likely vehicle type based on proportions
    let vehicleType = undefined;
    const vehicleRatio = width / height;
    
    // Mobile speed camera vans are taller/boxier
    if (isSpeedCamera && vehicleRatio < 1.8) {
      vehicleType = 'Mobile Speed Camera Van';
    } else if (vehicleRatio > 1.8 && vehicleRatio < 2.2) {
      vehicleType = whiteRatio > 0.5 ? 'Skoda Superb' : 'Holden Commodore';
    }

    return { hasPoliceColors, hasLightBar, vehicleType, isSpeedCamera };
  } catch (error) {
    console.error('Color analysis failed:', error);
    return { hasPoliceColors: false, hasLightBar: false, isSpeedCamera: false };
  }
}
