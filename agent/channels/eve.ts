import { createHash, timingSafeEqual } from "node:crypto";
import { eveChannel } from "eve/channels/eve";
import { localDev, type AuthFn, UnauthenticatedError, vercelOidc } from "eve/channels/auth";
import { auth } from "@/lib/auth";

const sha256 = (value: string) => createHash("sha256").update(value).digest();
const LEARNER_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * The KareerNXT backend (kareernxt-backend `POST /api/v1/chat`) relays a signed-in learner's
 * message with `Authorization: Bearer <KAREERNXT_CHAT_API_KEY>` and the learner's account id
 * in `X-KareerNxt-Learner`. The key proves the caller is the backend, which has already
 * verified the learner's Supabase sign-in, so the turn runs as that learner.
 * Compared as SHA-256 digests so the time taken says nothing about the key.
 */
const kareernxtBackend: AuthFn<Request> = async (request) => {
  const key = process.env.KAREERNXT_CHAT_API_KEY;
  if (!key) return null;
  const match = /^Bearer (\S+)$/i.exec(request.headers.get("authorization") ?? "");
  if (!match || !timingSafeEqual(sha256(match[1]), sha256(key))) return null;

  const learnerId = request.headers.get("x-kareernxt-learner") ?? "";
  if (!LEARNER_ID.test(learnerId)) {
    throw new UnauthenticatedError({
      code: "learner_required",
      message: "X-KareerNxt-Learner must be the learner's account id.",
    });
  }
  return {
    attributes: {},
    authenticator: "kareernxt-backend",
    principalId: learnerId.toLowerCase(),
    principalType: "user",
  };
};

const betterAuthSession: AuthFn<Request> = async (request) => {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return null;

  const attributes: Record<string, string> = {
    email: session.user.email,
    name: session.user.name,
  };
  if (session.user.image) {
    attributes.picture = session.user.image;
  }

  return {
    attributes,
    authenticator: "better-auth:vercel",
    principalId: session.user.id,
    principalType: "user",
  };
};

export default eveChannel({
  auth: [kareernxtBackend, betterAuthSession, vercelOidc(), localDev()],
});
