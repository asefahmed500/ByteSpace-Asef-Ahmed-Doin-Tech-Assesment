import { connectDB } from "@/lib/db/connect";
import { ok, serverError } from "@/lib/api/response";

export const dynamic = "force-dynamic";

/** Liveness + database readiness probe. */
export async function GET() {
  try {
    const conn = await connectDB();
    await conn.connection.db?.admin().ping();
    return ok({
      status: "healthy",
      database: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[health] database check failed", error);
    return serverError("Database is not reachable.");
  }
}
