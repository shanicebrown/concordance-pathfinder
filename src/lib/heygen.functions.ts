import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

/**
 * Mints a short-lived HeyGen streaming session token for the browser.
 * The API key never leaves the server.
 */
export const heygenSessionToken = createServerFn({ method: "POST" })
  .inputValidator((input) =>
    z.object({ preferredAvatar: z.string().optional() }).parse(input ?? {}),
  )
  .handler(async ({ data }) => {
    const key = process.env["HEYGEN_API_KEY"];
    if (!key) throw new Error("HeyGen is not configured yet.");

    const tokenRes = await fetch("https://api.heygen.com/v1/streaming.create_token", {
      method: "POST",
      headers: { "x-api-key": key, "content-type": "application/json" },
      body: "{}",
    });
    if (!tokenRes.ok) {
      const body = await tokenRes.text();
      throw new Error(
        tokenRes.status === 401
          ? "HeyGen rejected the API key. Check the key and that streaming is enabled on your plan."
          : `HeyGen could not start a session (${tokenRes.status}). ${body.slice(0, 200)}`,
      );
    }
    const tokenJson = (await tokenRes.json()) as { data?: { token?: string } };
    const token = tokenJson.data?.token;
    if (!token) throw new Error("HeyGen did not return a session token.");

    // Resolve an avatar this account can actually stream.
    let avatarId = data.preferredAvatar ?? "";
    try {
      const listRes = await fetch("https://api.heygen.com/v1/streaming/avatar.list", {
        headers: { "x-api-key": key },
      });
      if (listRes.ok) {
        const listJson = (await listRes.json()) as {
          data?: Array<{ avatar_id?: string; pose_name?: string }>;
        };
        const ids = (listJson.data ?? [])
          .map((a) => a.avatar_id)
          .filter((v): v is string => typeof v === "string" && v.length > 0);
        if (ids.length > 0 && (!avatarId || !ids.includes(avatarId))) {
          avatarId = ids[0]!;
        }
      }
    } catch {
      // Non-fatal: fall back to whatever was requested.
    }

    return { token, avatarId };
  });
