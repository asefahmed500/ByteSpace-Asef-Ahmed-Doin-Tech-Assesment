import { connectDB } from "@/lib/db/connect";
import { NewsletterSubscriber } from "@/lib/db/models";
import { recordAudit } from "./audit";

export async function subscribeToNewsletter(
  email: string,
  source = "footer",
  actorId?: string,
): Promise<"subscribed" | "already"> {
  await connectDB();
  const existing = await NewsletterSubscriber.findOne({ email }).lean();
  if (existing) return "already";
  try {
    await NewsletterSubscriber.create({ email, source });
  } catch (error) {
    if ((error as { code?: number }).code === 11000) return "already";
    throw error;
  }
  await recordAudit({ actorId: actorId ?? null, action: "newsletter.subscribe", meta: { email } });
  return "subscribed";
}

export async function listNewsletterSubscribers(limit = 100) {
  await connectDB();
  const docs = await NewsletterSubscriber.find().sort({ createdAt: -1 }).limit(limit).lean();
  return docs.map((doc) => ({
    id: String(doc._id),
    email: doc.email,
    source: doc.source,
    createdAt: doc.createdAt,
  }));
}
