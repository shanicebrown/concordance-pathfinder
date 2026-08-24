import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { heygenSessionToken } from "@/lib/heygen.functions";
import { Loader2, Video, VideoOff } from "lucide-react";
import {
  LiveAvatarSession,
  SessionEvent,
  SessionState,
  SessionDisconnectReason,
} from "@heygen/liveavatar-web-sdk";

export type AvatarHandle = { speak: (text: string) => void };

const CONNECT_TIMEOUT_MS = 25000;

/**
 * LiveAvatar interviewer that reads the interview questions out loud.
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
  const sessionRef = useRef<LiveAvatarSession | null>(null);
  const [status, setStatus] = useState<"idle" | "connecting" | "live" | "error">("idle");
  const statusRef = useRef(status);
  useEffect(() => {
    statusRef.current = status;
  }, [status]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    const timeoutId = window.setTimeout(() => {
      if (statusRef.current === "connecting") {
        const reason =
          "The video interviewer could not connect in time (network or WebRTC issue).";
        setError(reason);
        setStatus("error");
        onHandle(null);
        onUnavailable(reason);
      }
    }, CONNECT_TIMEOUT_MS);

    (async () => {
      setStatus("connecting");
      setError(null);
      try {
        const { token } = await tokenFn({ data: { preferredAvatar } });
        if (cancelled) return;

        const session = new LiveAvatarSession(token, { voiceChat: false });
        sessionRef.current = session;

        session.on(SessionEvent.SESSION_STATE_CHANGED, (state: SessionState) => {
          if (state === SessionState.CONNECTED) {
            setStatus("live");
            window.clearTimeout(timeoutId);
          }
        });

        session.on(SessionEvent.SESSION_STREAM_READY, () => {
          if (videoRef.current) {
            session.attach(videoRef.current);
          }
          setStatus("live");
          window.clearTimeout(timeoutId);
        });

        session.on(
          SessionEvent.SESSION_DISCONNECTED,
          (reason: SessionDisconnectReason) => {
            window.clearTimeout(timeoutId);
            if (cancelled) return;
            const msg =
              reason === SessionDisconnectReason.SESSION_START_FAILED
                ? "The video interviewer couldn't start the session."
                : "The video interviewer disconnected.";
            setError(msg);
            setStatus("error");
            onHandle(null);
            onUnavailable(msg);
          },
        );

        await session.start();
        if (cancelled) return;

        onHandle({
          speak: (text: string) => {
            if (!text.trim()) return;
            session.repeat(text);
          },
        });
      } catch (e) {
        window.clearTimeout(timeoutId);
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
      window.clearTimeout(timeoutId);
      onHandle(null);
      const s = sessionRef.current;
      sessionRef.current = null;
      if (s) void s.stop().catch(() => {});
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
