import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

// Warm, natural interviewer voice (ElevenLabs "Sarah")
const DEFAULT_VOICE_ID = "EXAVITQu4vr4xnSDxMaL";

export const speakText = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) =>
    z
      .object({
        text: z.string().min(1).max(4000),
        voiceId: z.string().optional(),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const apiKey = process.env.ELEVENLABS_API_KEY;
    if (!apiKey) return { ok: false as const, error: "Voice service is not connected." };

    const voiceId = data.voiceId || DEFAULT_VOICE_ID;
    const res = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`,
      {
        method: "POST",
        headers: {
          "xi-api-key": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: data.text,
          model_id: "eleven_turbo_v2_5",
          voice_settings: {
            stability: 0.45,
            similarity_boost: 0.75,
            style: 0.35,
            use_speaker_boost: true,
            speed: 1.0,
          },
        }),
      },
    );

    if (!res.ok) {
      const body = await res.text();
      console.error(`ElevenLabs TTS failed [${res.status}]: ${body}`);
      return { ok: false as const, error: `Voice service error (${res.status}).` };
    }

    const buf = await res.arrayBuffer();
    return { ok: true as const, audio: Buffer.from(buf).toString("base64") };
  });
