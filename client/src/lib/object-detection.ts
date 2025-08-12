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

// Enhanced police vehicle detection using heuristics
export function classifyPoliceVehicle(prediction: Prediction, videoElement: HTMLVideoElement): number {
  const baseConfidence = prediction.score;
  let policeConfidence = 0;

  // Basic vehicle type check
  if (['car', 'truck'].includes(prediction.class)) {
    policeConfidence += 0.3;
  }

  // Size-based heuristics (police cars are typically mid-sized)
  const [x, y, width, height] = prediction.bbox;
  const aspectRatio = width / height;
  
  if (aspectRatio >= 1.5 && aspectRatio <= 2.5) { // Typical car aspect ratio
    policeConfidence += 0.2;
  }

  // Position-based heuristics (police cars often on road)
  const videoWidth = videoElement.videoWidth;
  const videoHeight = videoElement.videoHeight;
  const centerY = y + height / 2;
  
  // Check if vehicle is in the lower portion of the frame (on road)
  if (centerY > videoHeight * 0.4) {
    policeConfidence += 0.2;
  }

  // Size consistency check (not too small, not too large)
  const relativeSize = (width * height) / (videoWidth * videoHeight);
  if (relativeSize > 0.01 && relativeSize < 0.3) {
    policeConfidence += 0.1;
  }

  // Combine base detection confidence with police-specific heuristics
  return Math.min(baseConfidence * (1 + policeConfidence), 1.0);
}

// Color-based detection (requires more sophisticated analysis)
export async function analyzeVehicleColors(
  video: HTMLVideoElement,
  bbox: [number, number, number, number]
): Promise<{ hasBlackWhite: boolean; hasLightBar: boolean }> {
  try {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return { hasBlackWhite: false, hasLightBar: false };

    const [x, y, width, height] = bbox;
    canvas.width = width;
    canvas.height = height;

    // Extract the vehicle region
    ctx.drawImage(video, x, y, width, height, 0, 0, width, height);
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;

    let blackWhitePixels = 0;
    let totalPixels = data.length / 4;
    let brightPixelsOnTop = 0;
    const topRegionHeight = height * 0.2; // Top 20% of vehicle

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const pixelIndex = i / 4;
      const pixelY = Math.floor(pixelIndex / width);

      // Check for black/white colors (common police car colors)
      const isBlackish = r < 50 && g < 50 && b < 50;
      const isWhitish = r > 200 && g > 200 && b > 200;
      
      if (isBlackish || isWhitish) {
        blackWhitePixels++;
      }

      // Check for bright pixels in top region (possible light bar)
      if (pixelY < topRegionHeight) {
        const brightness = (r + g + b) / 3;
        if (brightness > 180) {
          brightPixelsOnTop++;
        }
      }
    }

    const blackWhiteRatio = blackWhitePixels / totalPixels;
    const hasBlackWhite = blackWhiteRatio > 0.3; // 30% black/white pixels

    const topPixels = width * topRegionHeight;
    const brightRatio = brightPixelsOnTop / topPixels;
    const hasLightBar = brightRatio > 0.1; // 10% bright pixels on top

    return { hasBlackWhite, hasLightBar };
  } catch (error) {
    console.error('Color analysis failed:', error);
    return { hasBlackWhite: false, hasLightBar: false };
  }
}
