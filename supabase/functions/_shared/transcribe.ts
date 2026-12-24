// Speech-to-text with Whisper. Groq and OpenAI expose the same multipart endpoint; Gemini has
// no equivalent, so a user who only saved a Gemini key is transcribed on the platform's Groq key.
import type { ByokProvider } from "./byok.ts";
import { isKeyRejection, UserKeyRejectedError } from "./engine.ts";
import { fetchWithTimeout, isUpstreamTimeout, UPSTREAM_TIMEOUTS } from "./http.ts";

export type TranscriptionProvider = Extract<ByokProvider, "groq" | "openai">;

/** Providers that can transcribe, in the order a user's own keys are tried. */
export const TRANSCRIPTION_PROVIDERS: readonly TranscriptionProvider[] = ["groq", "openai"];

export const TRANSCRIPTION_MODELS: Record<TranscriptionProvider, string> = {
  groq: "whisper-large-v3",
  openai: "whisper-1",
};

const TRANSCRIPTION_ENDPOINTS: Record<TranscriptionProvider, string> = {
  groq: "https://api.groq.com/openai/v1/audio/transcriptions",
  openai: "https://api.openai.com/v1/audio/transcriptions",
};

const PROVIDER_NAMES: Record<TranscriptionProvider, string> = { groq: "Groq", openai: "OpenAI" };

export interface TranscriptionKey {
  provider: TranscriptionProvider;
  apiKey: string;
  userOwned: boolean;
}

export interface TranscriptionResult {
  text: string;
  provider: TranscriptionProvider;
  model: string;
}

/** A failed transcription, with the provider that failed last (for the usage log). */
export class TranscriptionError extends Error {
  constructor(
    message: string,
    readonly provider: TranscriptionProvider,
    readonly rateLimited: boolean,
  ) {
    super(message);
    this.name = "TranscriptionError";
  }
}

/**
 * Transcribes a file with the first key that works. Rate limits, 5xx and timeouts move on to
 * the next key; a rejected user key throws UserKeyRejectedError immediately.
 */
export async function transcribe(
  file: Blob,
  filename: string,
  keys: TranscriptionKey[],
  fetchImpl: typeof fetchWithTimeout = fetchWithTimeout,
): Promise<TranscriptionResult> {
  if (keys.length === 0) throw new Error("NO_TRANSCRIPTION_KEY");
  let lastError: unknown;
  for (const { provider, apiKey, userOwned } of keys) {
    const model = TRANSCRIPTION_MODELS[provider];
    const form = new FormData();
    form.append("file", file, filename);
    form.append("model", model);
    form.append("response_format", "json");
    form.append("temperature", "0");

    let resp: Response;
    try {
      resp = await fetchImpl(TRANSCRIPTION_ENDPOINTS[provider], {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}` },
        body: form,
      }, UPSTREAM_TIMEOUTS.whisper);
    } catch (e) {
      if (!isUpstreamTimeout(e)) throw e;
      lastError = e;
      continue;
    }
    if (resp.ok) {
      const body = await resp.json().catch(() => ({}));
      return { text: String(body?.text ?? "").trim(), provider, model };
    }

    const detail = (await resp.text().catch(() => "")).slice(0, 160);
    if (userOwned && isKeyRejection(resp.status, detail)) throw new UserKeyRejectedError(provider, resp.status);
    const rateLimited = resp.status === 429;
    lastError = new TranscriptionError(
      rateLimited
        ? `RATE_LIMITED: ${PROVIDER_NAMES[provider]} rate limit reached. Try again in a minute.`
        : `WHISPER_${resp.status}:${detail}`,
      provider,
      rateLimited,
    );
    if (!rateLimited && resp.status < 500) throw lastError;
  }
  throw lastError;
}
