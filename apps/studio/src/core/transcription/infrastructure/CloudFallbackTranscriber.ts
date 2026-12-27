import {
  Document,
  Line,
  Section,
  Segment,
  TimeFragment,
  Word,
  type AudioDecoder,
} from '@tscaps/engine';
import type { ConfigurableTranscriber } from '@core/transcription/domain/ConfigurableTranscriber';
import type { TranscriptionRequest } from '@core/transcription/domain/TranscriptionRequest';
import type { TranscriptionRequester } from '@core/transcription/domain/TranscriptionRequester';
import type { TranscriptionResult } from '@core/transcription/domain/TranscriptionResult';
import { AudioExtractionFailedError } from '@core/transcription/domain/errors/AudioExtractionFailedError';
import type { PreprocessingProgressPhase } from '@core/preprocessing/domain/PreprocessingProgressStatus';
import type { PreprocessingProgressStore } from '@core/preprocessing/store/PreprocessingProgressStore';
import type { WaveformMemory } from '@core/audio/domain/WaveformMemory';
import { WAVEFORM_PEAKS_PER_SECOND } from '@core/audio/domain/WaveformResolution';
import type { AudioPeakFolder } from '@core/audio/infrastructure/AudioPeakFolder';
import { normalizeSpeechPcmInPlace } from '@core/transcription/services/normalizeSpeechPcm';
import { encodePcmToWavBlob } from '@core/transcription/services/encodePcmToWav';

// Stay safely under Vercel's ~4.5 MB serverless body limit (~110 s at 16 kHz mono WAV).
const MAX_CLOUD_WAV_BYTES = 3.8 * 1024 * 1024;
const CLOUD_ENDPOINT = '/api/transcribe';

interface CloudWord {
  text: string;
  start: number;
  end: number;
}

interface CloudTranscribeResponse {
  words?: CloudWord[];
  language?: string | null;
}

/**
 * Mobile-first transcriber that attempts fast server-side Groq Whisper
 * Large v3 (`/api/transcribe`) first for near-instant, high-accuracy results
 * with zero phone RAM pressure — and transparently falls back to the local
 * in-browser Whisper worker whenever cloud transcription is unavailable,
 * unconfigured, or the clip exceeds the single-request size limit.
 */
export class CloudFallbackTranscriber implements ConfigurableTranscriber {
  readonly initialPhase: PreprocessingProgressPhase = 'audio-extract';

  constructor(
    private readonly fallback: ConfigurableTranscriber,
    private readonly decoder: AudioDecoder,
    private readonly sampleRate: number,
    private readonly peakFolder: AudioPeakFolder,
    private readonly waveformMemory: WaveformMemory,
  ) {}

  async transcribe(
    audio: Blob,
    requester: TranscriptionRequester,
    request: TranscriptionRequest,
  ): Promise<TranscriptionResult> {
    const pcm = await this.extractPcm(audio, requester.progress);
    const peaks = this.peakFolder.ofPcm(pcm, this.sampleRate, WAVEFORM_PEAKS_PER_SECOND);
    this.waveformMemory.remember(audio, WAVEFORM_PEAKS_PER_SECOND, peaks);

    normalizeSpeechPcmInPlace(pcm);

    const wavBlob = encodePcmToWavBlob(pcm, this.sampleRate);
    if (wavBlob.size <= MAX_CLOUD_WAV_BYTES) {
      const cloudResult = await this.tryCloudTranscribe(wavBlob, requester.progress, request);
      if (cloudResult !== null) return cloudResult;
    }

    return this.fallback.transcribe(audio, requester, request);
  }

  private async extractPcm(audio: Blob, progress: PreprocessingProgressStore): Promise<Float32Array> {
    progress.setAudioExtractProgress(0);
    try {
      return await this.decoder.decode(audio, this.sampleRate, (fraction) => {
        progress.setAudioExtractProgress(fraction);
      });
    } catch (cause) {
      throw new AudioExtractionFailedError({ cause });
    }
  }

  private async tryCloudTranscribe(
    wavBlob: Blob,
    progress: PreprocessingProgressStore,
    request: TranscriptionRequest,
  ): Promise<TranscriptionResult | null> {
    try {
      progress.enterInferringPhase();
      const form = new FormData();
      form.append('audio', wavBlob, 'audio.wav');
      if (request.options?.language) form.append('language', request.options.language);
      if (request.options?.task) form.append('task', request.options.task);

      const response = await fetch(CLOUD_ENDPOINT, {
        method: 'POST',
        body: form,
      });

      if (!response.ok) {
        console.warn('[cloud-transcribe] falling back to local Whisper:', response.status);
        return null;
      }

      const data = (await response.json()) as CloudTranscribeResponse;
      const serialized = Array.isArray(data.words) ? data.words : [];
      const words = serialized
        .filter((w) => typeof w.text === 'string' && w.text.trim().length > 0)
        .map((w) => new Word({
          text: w.text.trim(),
          time: new TimeFragment(Math.max(0, w.start), Math.max(w.start, w.end)),
        }));
      const segments = words.length === 0 ? [] : [new Segment({ lines: [new Line({ words })] })];
      progress.setInferringProgress(1);
      return {
        document: new Document({
          sections: [new Section({ segments, kind: '' })],
          language: data.language ?? request.options?.language ?? null,
        }),
        untranscribedRegions: [],
      };
    } catch (err) {
      console.warn('[cloud-transcribe] request failed, falling back to local Whisper:', err);
      return null;
    }
  }
}
