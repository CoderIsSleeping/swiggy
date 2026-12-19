import { connection } from "next/server";

/**
 * GET /api/health  →  { status: "ok", time, uptimeSeconds, commit }
 *
 * Health check for uptime monitors. `connection()` keeps it out of the build-time prerender, so
 * every request is answered by the running server. HEAD is supported for monitors that only
 * look at the status code.
 */

const NO_STORE = { "Cache-Control": "no-store, max-age=0" };

export async function GET() {
  await connection();
  return Response.json(
    {
      status: "ok",
      time: new Date().toISOString(),
      uptimeSeconds: Math.round(process.uptime()),
      commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "local",
    },
    { headers: NO_STORE },
  );
}

export async function HEAD() {
  await connection();
  return new Response(null, { status: 200, headers: NO_STORE });
}
