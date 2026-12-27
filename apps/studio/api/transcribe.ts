export const config = {
  maxDuration: 60,
};

interface GroqWord {
  word: string;
  start: number;
  end: number;
}

interface GroqSegment {
  text: string;
  start: number;
  end: number;
}

interface GroqVerboseResponse {
  text?: string;
  language?: string;
  words?: GroqWord[];
  segments?: GroqSegment[];
}

interface NormalizedWord {
  text: string;
  start: number;
  end: number;
}

/**
 * Estimates per-word timestamps proportionally across a segment when the
 * upstream endpoint (such as Whisper translations) returns only segment
 * boundaries.
 */
function wordsFromSegments(segments: readonly GroqSegment[]): NormalizedWord[] {
  const result: NormalizedWord[] = [];
  for (const segment of segments) {
    const tokens = (segment.text || '')
      .trim()
      .split(/\s+/)
      .filter((t) => t.length > 0);
    if (tokens.length === 0) continue;

    const segStart = Math.max(0, Number(segment.start) || 0);
    const segEnd = Math.max(segStart + 0.05, Number(segment.end) || segStart + tokens.length * 0.25);
    const duration = segEnd - segStart;
    const totalWeight = tokens.reduce((sum, token) => sum + Math.max(1, token.length), 0);

    let cursor = segStart;
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i]!;
      const weight = Math.max(1, token.length);
      const isLast = i === tokens.length - 1;
      const wordEnd = isLast ? segEnd : Math.min(segEnd, cursor + (duration * weight) / totalWeight);
      result.push({
        text: token,
        start: Number(cursor.toFixed(3)),
        end: Number(Math.max(cursor + 0.02, wordEnd).toFixed(3)),
      });
      cursor = wordEnd;
    }
  }
  return result;
}

function normalizeWords(payload: GroqVerboseResponse): NormalizedWord[] {
  if (Array.isArray(payload.words) && payload.words.length > 0) {
    return payload.words
      .map((w) => ({
        text: (w.word || '').trim(),
        start: Math.max(0, Number(w.start) || 0),
        end: Math.max(Number(w.start) || 0, Number(w.end) || 0),
      }))
      .filter((w) => w.text.length > 0);
  }
  if (Array.isArray(payload.segments) && payload.segments.length > 0) {
    return wordsFromSegments(payload.segments);
  }
  if (payload.text && payload.text.trim().length > 0) {
    return wordsFromSegments([{ text: payload.text, start: 0, end: 1 }]);
  }
  return [];
}

/**
 * Vercel Serverless Function for fast, accurate mobile-first transcription
 * and Telugu -> English translation using Groq Whisper Large v3.
 *
 * Expects `GROQ_API_KEY` in Vercel project environment variables.
 */
export default async function handler(req: Request): Promise<Response> {
  const apiKey = process.env.GROQ_API_KEY?.trim();

  if (req.method === 'GET') {
    return Response.json({ available: Boolean(apiKey), provider: 'groq', model: 'whisper-large-v3' });
  }

  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  if (!apiKey) {
    return Response.json(
      { error: 'Cloud transcription is not configured.', code: 'CLOUD_UNAVAILABLE' },
      { status: 503 },
    );
  }

  try {
    const incoming = await req.formData();
    const audio = incoming.get('audio');
    if (!(audio instanceof Blob) || audio.size === 0) {
      return Response.json({ error: 'Missing audio file' }, { status: 400 });
    }

    const rawTask = String(incoming.get('task') ?? 'transcribe');
    const task: 'transcribe' | 'translate' = rawTask === 'translate' ? 'translate' : 'transcribe';
    const language = String(incoming.get('language') ?? '').trim();

    const upstreamForm = new FormData();
    upstreamForm.append('file', audio, 'audio.wav');
    upstreamForm.append('model', 'whisper-large-v3');
    upstreamForm.append('response_format', 'verbose_json');
    upstreamForm.append('temperature', '0');

    if (task === 'transcribe') {
      upstreamForm.append('timestamp_granularities[]', 'word');
      upstreamForm.append('timestamp_granularities[]', 'segment');
      if (language) {
        upstreamForm.append('language', language);
      }
    }

    const endpoint = task === 'translate'
      ? 'https://api.groq.com/openai/v1/audio/translations'
      : 'https://api.groq.com/openai/v1/audio/transcriptions';

    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
      body: upstreamForm,
    });

    if (!upstream.ok) {
      const details = await upstream.text().catch(() => '');
      return Response.json(
        { error: 'Upstream transcription failed', status: upstream.status, details: details.slice(0, 300) },
        { status: upstream.status >= 500 ? 502 : upstream.status },
      );
    }

    const payload = (await upstream.json()) as GroqVerboseResponse;
    const words = normalizeWords(payload);
    return Response.json({
      words,
      language: task === 'translate' ? 'en' : (payload.language ?? (language || null)),
      text: payload.text ?? '',
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected server error';
    return Response.json({ error: message }, { status: 500 });
  }
}
