// Autocorrelation-based pitch detection (YIN algorithm simplified)

/**
 * Detect pitch from audio buffer using autocorrelation
 * Returns frequency in Hz, or -1 if no pitch detected
 */
export function detectPitch(
  audioBuffer: Float32Array,
  sampleRate: number
): number {
  // Minimum and maximum frequencies we care about (guitar range)
  const MIN_FREQ = 60; // ~B1
  const MAX_FREQ = 1200; // ~D6
  
  const minPeriod = Math.floor(sampleRate / MAX_FREQ);
  const maxPeriod = Math.floor(sampleRate / MIN_FREQ);
  
  // Autocorrelation
  const correlations = new Float32Array(maxPeriod);
  
  for (let lag = minPeriod; lag < maxPeriod; lag++) {
    let sum = 0;
    for (let i = 0; i < audioBuffer.length - lag; i++) {
      sum += audioBuffer[i] * audioBuffer[i + lag];
    }
    correlations[lag] = sum;
  }
  
  // Find the peak correlation (excluding lag 0)
  let maxCorrelation = -Infinity;
  let bestLag = -1;
  
  for (let lag = minPeriod; lag < maxPeriod; lag++) {
    if (correlations[lag] > maxCorrelation) {
      maxCorrelation = correlations[lag];
      bestLag = lag;
    }
  }
  
  // Check if we have a strong enough signal
  const threshold = 0.01; // Adjust based on testing
  if (maxCorrelation < threshold) {
    return -1; // No clear pitch detected
  }
  
  // Parabolic interpolation for better accuracy
  if (bestLag > minPeriod && bestLag < maxPeriod - 1) {
    const y1 = correlations[bestLag - 1];
    const y2 = correlations[bestLag];
    const y3 = correlations[bestLag + 1];
    
    const delta = (y3 - y1) / (2 * (2 * y2 - y1 - y3));
    bestLag += delta;
  }
  
  return sampleRate / bestLag;
}

/**
 * Calculate RMS (Root Mean Square) for volume detection
 */
export function calculateRMS(audioBuffer: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < audioBuffer.length; i++) {
    sum += audioBuffer[i] * audioBuffer[i];
  }
  return Math.sqrt(sum / audioBuffer.length);
}

/**
 * Apply a simple low-pass filter to smooth out noise
 */
export function lowPassFilter(
  audioBuffer: Float32Array,
  alpha: number = 0.9
): Float32Array {
  const filtered = new Float32Array(audioBuffer.length);
  filtered[0] = audioBuffer[0];
  
  for (let i = 1; i < audioBuffer.length; i++) {
    filtered[i] = alpha * filtered[i - 1] + (1 - alpha) * audioBuffer[i];
  }
  
  return filtered;
}
