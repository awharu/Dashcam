/**
 * Image enhancement utilities for night vision and low-light detection
 */

export interface EnhancementSettings {
  brightness: number;
  contrast: number;
  gamma: number;
  nightVisionEnabled: boolean;
  edgeEnhancement: boolean;
}

/**
 * Apply night vision filter to canvas
 */
export function applyNightVision(
  canvas: HTMLCanvasElement,
  settings: EnhancementSettings
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  // Apply night vision green tint and enhancement
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    // Convert to grayscale with green emphasis
    const gray = 0.299 * r + 0.587 * g + 0.114 * b;
    
    // Apply brightness and contrast adjustments
    let enhanced = (gray + settings.brightness) * settings.contrast;
    
    // Apply gamma correction for better low-light visibility
    enhanced = Math.pow(enhanced / 255, 1 / settings.gamma) * 255;
    
    // Clamp values
    enhanced = Math.max(0, Math.min(255, enhanced));

    if (settings.nightVisionEnabled) {
      // Night vision green tint
      data[i] = enhanced * 0.1;     // Red channel (reduced)
      data[i + 1] = enhanced * 1.2; // Green channel (enhanced)
      data[i + 2] = enhanced * 0.1; // Blue channel (reduced)
    } else {
      // Enhanced grayscale for low-light
      data[i] = enhanced;
      data[i + 1] = enhanced;
      data[i + 2] = enhanced;
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

/**
 * Detect if image is low-light based on average brightness
 */
export function detectLowLight(canvas: HTMLCanvasElement): boolean {
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  
  let totalBrightness = 0;
  const sampleRate = 10; // Sample every 10th pixel for performance
  let sampledPixels = 0;

  for (let i = 0; i < data.length; i += 4 * sampleRate) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    
    // Calculate perceived brightness
    const brightness = 0.299 * r + 0.587 * g + 0.114 * b;
    totalBrightness += brightness;
    sampledPixels++;
  }

  const averageBrightness = totalBrightness / sampledPixels;
  
  // Consider low-light if average brightness is below 60 (out of 255)
  return averageBrightness < 60;
}

/**
 * Apply edge enhancement for better object detection in low light
 */
export function enhanceEdges(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  const width = canvas.width;
  const height = canvas.height;
  
  // Create a copy for edge detection
  const output = new Uint8ClampedArray(data);
  
  // Sobel edge detection kernel
  const sobelX = [-1, 0, 1, -2, 0, 2, -1, 0, 1];
  const sobelY = [-1, -2, -1, 0, 0, 0, 1, 2, 1];
  
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      let pixelX = 0;
      let pixelY = 0;
      
      // Apply Sobel kernels
      for (let ky = -1; ky <= 1; ky++) {
        for (let kx = -1; kx <= 1; kx++) {
          const idx = ((y + ky) * width + (x + kx)) * 4;
          const gray = data[idx] * 0.299 + data[idx + 1] * 0.587 + data[idx + 2] * 0.114;
          const kernelIdx = (ky + 1) * 3 + (kx + 1);
          
          pixelX += gray * sobelX[kernelIdx];
          pixelY += gray * sobelY[kernelIdx];
        }
      }
      
      // Calculate edge magnitude
      const magnitude = Math.sqrt(pixelX * pixelX + pixelY * pixelY);
      const idx = (y * width + x) * 4;
      
      // Blend edge detection with original image
      const edgeStrength = Math.min(255, magnitude) / 255;
      output[idx] = data[idx] + edgeStrength * 50;     // Enhance edges
      output[idx + 1] = data[idx + 1] + edgeStrength * 50;
      output[idx + 2] = data[idx + 2] + edgeStrength * 50;
    }
  }
  
  // Update canvas with enhanced image
  const enhancedData = new ImageData(output, width, height);
  ctx.putImageData(enhancedData, 0, 0);
}

/**
 * Adaptive histogram equalization for contrast enhancement
 */
export function adaptiveHistogramEqualization(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  
  // Calculate histogram
  const histogram = new Array(256).fill(0);
  for (let i = 0; i < data.length; i += 4) {
    const gray = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
    histogram[gray]++;
  }
  
  // Calculate cumulative distribution
  const cdf = new Array(256);
  cdf[0] = histogram[0];
  for (let i = 1; i < 256; i++) {
    cdf[i] = cdf[i - 1] + histogram[i];
  }
  
  // Normalize CDF
  const totalPixels = canvas.width * canvas.height;
  const normalizedCdf = cdf.map(val => Math.round((val * 255) / totalPixels));
  
  // Apply equalization
  for (let i = 0; i < data.length; i += 4) {
    const gray = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
    const enhanced = normalizedCdf[gray];
    
    // Apply to all channels
    const ratio = enhanced / gray || 1;
    data[i] = Math.min(255, data[i] * ratio);
    data[i + 1] = Math.min(255, data[i + 1] * ratio);
    data[i + 2] = Math.min(255, data[i + 2] * ratio);
  }
  
  ctx.putImageData(imageData, 0, 0);
}

/**
 * Process frame for enhanced detection in low light
 */
export function processLowLightFrame(
  sourceCanvas: HTMLCanvasElement,
  targetCanvas: HTMLCanvasElement,
  settings: EnhancementSettings
): void {
  const ctx = targetCanvas.getContext('2d');
  if (!ctx) return;

  // Copy original image to target canvas
  ctx.drawImage(sourceCanvas, 0, 0, targetCanvas.width, targetCanvas.height);

  // Detect if low-light conditions
  const isLowLight = detectLowLight(targetCanvas);
  
  if (isLowLight || settings.nightVisionEnabled) {
    // Apply adaptive histogram equalization first
    adaptiveHistogramEqualization(targetCanvas);
    
    // Apply night vision or low-light enhancement
    applyNightVision(targetCanvas, settings);
    
    // Optionally enhance edges for better detection
    if (settings.edgeEnhancement) {
      enhanceEdges(targetCanvas);
    }
  }
}

/**
 * Auto-adjust enhancement settings based on ambient light
 */
export function autoAdjustSettings(
  canvas: HTMLCanvasElement,
  baseSettings: EnhancementSettings
): EnhancementSettings {
  const ctx = canvas.getContext('2d');
  if (!ctx) return baseSettings;

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  
  let totalBrightness = 0;
  let minBrightness = 255;
  let maxBrightness = 0;
  const sampleRate = 10;
  let sampledPixels = 0;

  for (let i = 0; i < data.length; i += 4 * sampleRate) {
    const brightness = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    totalBrightness += brightness;
    minBrightness = Math.min(minBrightness, brightness);
    maxBrightness = Math.max(maxBrightness, brightness);
    sampledPixels++;
  }

  const avgBrightness = totalBrightness / sampledPixels;
  const dynamicRange = maxBrightness - minBrightness;

  // Auto-adjust settings based on scene analysis
  const adjustedSettings = { ...baseSettings };
  
  if (avgBrightness < 30) {
    // Very dark scene
    adjustedSettings.brightness = 40;
    adjustedSettings.contrast = 1.8;
    adjustedSettings.gamma = 0.5;
    adjustedSettings.nightVisionEnabled = true;
    adjustedSettings.edgeEnhancement = true;
  } else if (avgBrightness < 60) {
    // Low light scene
    adjustedSettings.brightness = 20;
    adjustedSettings.contrast = 1.5;
    adjustedSettings.gamma = 0.7;
    adjustedSettings.edgeEnhancement = true;
  } else if (avgBrightness < 100) {
    // Moderate light
    adjustedSettings.brightness = 10;
    adjustedSettings.contrast = 1.2;
    adjustedSettings.gamma = 0.9;
  }
  
  // Adjust for low dynamic range (foggy/hazy conditions)
  if (dynamicRange < 50) {
    adjustedSettings.contrast *= 1.3;
    adjustedSettings.edgeEnhancement = true;
  }

  return adjustedSettings;
}