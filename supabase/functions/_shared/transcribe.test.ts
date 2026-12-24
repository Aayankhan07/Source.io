import { describe, it, expect, vi } from "vitest";
import { UserKeyRejectedError } from "./engine";
import { UpstreamTimeoutError } from "./http";
import { transcribe, TranscriptionError, type TranscriptionKey } from "./transcribe";

const groq: TranscriptionKey = { provider: "groq", apiKey: "gsk_x", userOwned: true };
const openai: TranscriptionKey = { provider: "openai", apiKey: "sk-x", userOwned: true };
const file = new Blob(["audio"]);
const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });

describe("transcribe", () => {
  it("uses the first key and sends it only to its own provider", async () => {
    const doFetch = vi.fn(async () => reply(200, { text: " hello " }));
    const result = await transcribe(file, "a.mp3", [openai], doFetch as never);
    expect(result).toEqual({ text: "hello", provider: "openai", model: "whisper-1" });
    const [url, init] = doFetch.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toContain("api.openai.com");
    expect(init.headers).toEqual({ Authorization: "Bearer sk-x" });
  });

  it("moves on to the next key after a rate limit or a timeout", async () => {
    const limited = vi.fn().mockResolvedValueOnce(reply(429, {})).mockResolvedValueOnce(reply(200, { text: "ok" }));
    expect((await transcribe(file, "a.mp3", [groq, openai], limited as never)).provider).toBe("openai");
    const slow = vi
      .fn()
      .mockRejectedValueOnce(new UpstreamTimeoutError("groq", 1))
      .mockResolvedValueOnce(reply(200, { text: "ok" }));
    expect((await transcribe(file, "a.mp3", [groq, openai], slow as never)).provider).toBe("openai");
  });

  it("stops at a rejected user key instead of trying another", async () => {
    const doFetch = vi.fn(async () => reply(401, {}));
    await expect(transcribe(file, "a.mp3", [groq, openai], doFetch as never)).rejects.toBeInstanceOf(UserKeyRejectedError);
    expect(doFetch).toHaveBeenCalledTimes(1);
  });

  it("reports which provider failed", async () => {
    const error = await transcribe(file, "a.mp3", [groq], (async () => reply(429, {})) as never).catch((e) => e);
    expect(error).toBeInstanceOf(TranscriptionError);
    expect(error).toMatchObject({ provider: "groq", rateLimited: true });
    expect(error.message).toMatch(/^RATE_LIMITED/);
    await expect(transcribe(file, "a.mp3", [], vi.fn() as never)).rejects.toThrow("NO_TRANSCRIPTION_KEY");
  });
});
