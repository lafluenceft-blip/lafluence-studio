import type { WhisperDevice, WhisperModel } from '@tscaps/engine';

export type TranscribeBackend = Extract<WhisperDevice, 'wasm' | 'webgpu'>;
export type TranscribeModel = Extract<
  WhisperModel,
  'tiny' | 'base' | 'small' | 'medium' | 'distil-small.en' | 'distil-medium.en'
>;

/**
 * User-tunable transcription settings. `backend` chooses where Whisper
 * runs (CPU/WASM by default, WebGPU as opt-in); `model` picks the
 * Whisper variant. The `distil-*.en` variants are English-only and
 * WASM-only for higher English accuracy and speed.
 */
export interface TranscribePreference {
  readonly backend: TranscribeBackend;
  readonly model: TranscribeModel;
}

export const DEFAULT_TRANSCRIBE_PREFERENCE: TranscribePreference = {
  backend: 'wasm',
  model: 'base',
};

/**
 * Lighter default for mobile browsers: `tiny` (~40 MB) dramatically lowers
 * download time and WASM heap pressure compared to `base` (~75 MB).
 */
export const MOBILE_DEFAULT_TRANSCRIBE_PREFERENCE: TranscribePreference = {
  backend: 'wasm',
  model: 'tiny',
};
