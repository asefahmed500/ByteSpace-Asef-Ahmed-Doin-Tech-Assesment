import * as models from "@/lib/db/models";
import type { Model } from "mongoose";

/** Remove every document between tests without touching indexes. */
export async function clearDatabase(): Promise<void> {
  await Promise.all(
    Object.values(models).map((model) => (model as Model<unknown>).deleteMany({})),
  );
}
