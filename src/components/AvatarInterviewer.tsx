import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { heygenSessionToken } from "@/lib/heygen.functions";
import { Loader2, Video, VideoOff } from "lucide-react";

export type AvatarHandle = { speak: (text: string) => void };

/**
 * HeyGen streaming avatar that reads the interview questions out loud.
 * Loaded only in the browser — the SDK touches WebRTC at import time.
 */
export function AvatarInterviewer({
  active,
  personaName,
  preferredAvatar,
  onHandle,
  onUnavailable,
}: {
  active: boolean;
  personaName: string;
  preferredAvatar?: string;
  onHandle: (h: AvatarHandle | null) => void;
  onUnavailable: (reason: string) => void;
}) {
  const tokenFn = useServerFn(heygenSessionToken);
  const videoRef = useRef<HTMLVideoElement>(null);
  const avatarRef = useRef<any>(null);
  const [status, setStatus] = useState<"idle" | "connecting" | "live" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!active) return;
    let cancelled = false;

    (async () => {
      setStatus("connecting");
      setError(null);
      try {
        const { token, avatarId } = await tokenFn({ data: { preferredAvatar } });
        const mod = await import("@heygen/streaming-avatar");
        const StreamingAvatar = mod.default;
        const { AvatarQuality, StreamingEvents, TaskType } = mod;
        if (cancelled) return;

        const avatar = new StreamingAvatar({ token });
        avatarRef.current = avatar;

        avatar.on(StreamingEvents.STREAM_READY, (event: any) => {
          if (videoRef.current && event.detail) {
            videoRef.current.srcObject = event.detail;
            void videoRef.current.play().catch(() => {});
          }
          setStatus("live");
        });
        avatar.on(StreamingEvents.STREAM_DISCONNECTED, () => setStatus("idle"));

        await avatar.createStartAvatar({
          quality: AvatarQuality.Low,
          avatarName: avatarId,
          language: "en",
        });
        if (cancelled) return;

        onHandle({
          speak: (text: string) => {
            if (!text.trim()) return;
            void avatar.speak({ text, taskType: TaskType.REPEAT }).catch(() => {});
          },
        });
      } catch (e) {
        if (cancelled) return;
        const msg = e instanceof Error ? e.message : "Could not start the video interviewer.";
        setError(msg);
        setStatus("error");
        onHandle(null);
        onUnavailable(msg);
      }
    })();

    return () => {
      cancelled = true;
      onHandle(null);
      const a = avatarRef.current;
      avatarRef.current = null;
      if (a?.stopAvatar) void a.stopAvatar().catch(() => {});
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, preferredAvatar]);

  if (!active) return null;

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden">
      <div className="relative aspect-video bg-muted">
        <video ref={videoRef} playsInline autoPlay className="w-full h-full object-cover" />
        {status !== "live" && (
          <div className="absolute inset-0 grid place-items-center text-sm text-muted-foreground gap-2 px-6 text-center">
            {status === "connecting" && (
              <span className="inline-flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" /> Connecting {personaName}…
              </span>
            )}
            {status === "error" && (
              <span className="inline-flex items-center gap-2 text-destructive">
                <VideoOff className="w-4 h-4" /> {error}
              </span>
            )}
          </div>
        )}
      </div>
      <div className="px-4 py-2 text-xs text-muted-foreground flex items-center gap-2 border-t border-border">
        <Video className="w-3.5 h-3.5" />
        {status === "live" ? `${personaName} is on camera` : "Video interviewer"}
      </div>
    </div>
  );
}
