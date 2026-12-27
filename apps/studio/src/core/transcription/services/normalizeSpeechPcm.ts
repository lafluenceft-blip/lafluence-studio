/**
 * Prepares decoded mono PCM audio for Whisper inference:
 * 1. Removes DC offset (common on phone microphones).
 * 2. Peak-normalizes quiet speech up to `TARGET_PEAK` (~-0.9 dBFS),
 *    capped at `MAX_GAIN` (+18 dB) so near-silence isn't amplified into noise.
 */
const TARGET_PEAK = 0.9;
const MIN_PEAK_THRESHOLD = 0.01;
const MAX_GAIN = 8.0;
const MIN_GAIN_CHANGE = 1.15;

export function normalizeSpeechPcmInPlace(pcm: Float32Array): void {
  const length = pcm.length;
  if (length === 0) return;

  let sum = 0;
  for (let i = 0; i < length; i++) {
    sum += pcm[i]!;
  }
  const mean = sum / length;
  const removeDc = Math.abs(mean) > 1e-4;

  let peak = 0;
  for (let i = 0; i < length; i++) {
    const sample = removeDc ? pcm[i]! - mean : pcm[i]!;
    if (removeDc) pcm[i] = sample;
    const abs = Math.abs(sample);
    if (abs > peak) peak = abs;
  }

  if (peak < MIN_PEAK_THRESHOLD) return;
  const gain = Math.min(TARGET_PEAK / peak, MAX_GAIN);
  if (gain <= MIN_GAIN_CHANGE) return;

  for (let i = 0; i < length; i++) {
    const scaled = pcm[i]! * gain;
    pcm[i] = scaled > 1 ? 1 : scaled < -1 ? -1 : scaled;
  }
}
