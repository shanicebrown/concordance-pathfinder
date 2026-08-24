import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const LIVEAVATAR_API = "https://api.liveavatar.com";

type Avatar = {
  id: string;
  name?: string;
  default_voice_agent_id?: string;
};

/**
 * Mints a short-lived LiveAvatar session token for the browser.
 * The API key never leaves the server.
 */
export const heygenSessionToken = createServerFn({ method: "POST" })
  .inputValidator((input) =>
    z.object({ preferredAvatar: z.string().optional() }).parse(input ?? {}),
  )
  .handler(async ({ data }) => {
    const key = process.env["HEYGEN_API_KEY"];
    if (!key) throw new Error("HeyGen is not configured yet.");

    // Resolve an avatar this account can stream.
    // HEYGEN_AVATAR_ID pins a consistent avatar; otherwise fall back to the first public avatar.
    const pinnedId = process.env["HEYGEN_AVATAR_ID"] ?? data.preferredAvatar;
    let avatar: Avatar | null = null;

    try {
      const listRes = await fetch(
        `${LIVEAVATAR_API}/v1/avatars/public?page_size=100`,
        { headers: { "X-API-KEY": key } },
      );
      if (!listRes.ok) throw new Error("Could not list avatars");
      const listJson = (await listRes.json()) as {
        data?: { results?: Avatar[] };
      };
      const results = (listJson.data?.results ?? []).filter(
        (a) => a.id && a.default_voice_agent_id,
      );

      if (pinnedId) {
        avatar = results.find((a) => a.id === pinnedId) ?? null;
      }
      if (!avatar && results.length > 0) {
        avatar = results[0]!;
      }
      if (!avatar) {
        throw new Error(
          "No LiveAvatar avatars are available in this account. Create or select an avatar in HeyGen, then try again.",
        );
      }
    } catch (e) {
      if (e instanceof Error && e.message.includes("No LiveAvatar")) throw e;
      throw new Error(
        "Could not reach HeyGen to find an avatar. Practice will continue with the voice interviewer.",
      );
    }

    const tokenRes = await fetch(`${LIVEAVATAR_API}/v1/sessions/token`, {
      method: "POST",
      headers: { "X-API-KEY": key, "content-type": "application/json" },
      body: JSON.stringify({
        mode: "FULL",
        avatar_id: avatar.id,
        voice_agent: { id: avatar.default_voice_agent_id },
      }),
    });

    if (!tokenRes.ok) {
      const body = await tokenRes.text();
      if (tokenRes.status === 401 || tokenRes.status === 403) {
        throw new Error(
          "HeyGen rejected the API key. Check the key in your HeyGen account settings.",
        );
      }
      if (tokenRes.status === 404) {
        throw new Error(
          "This HeyGen account doesn't have LiveAvatar access, so a video interviewer can't start. Enable LiveAvatar on your HeyGen plan, then try again. Practice will continue with the voice interviewer.",
        );
      }
      throw new Error(
        `HeyGen could not start a session (${tokenRes.status}). ${body.slice(0, 200)}`,
      );
    }

    const tokenJson = (await tokenRes.json()) as {
      data?: { session_token?: string };
    };
    const token = tokenJson.data?.session_token;
    if (!token) throw new Error("HeyGen did not return a session token.");

    return { token, avatarId: avatar.id, avatarName: avatar.name };
  });
