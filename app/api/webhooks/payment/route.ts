import { createHmac, timingSafeEqual } from "node:crypto";
import { fulfillExternalOrder } from "@/lib/services/enrollments";
import { fail, ok, serverError } from "@/lib/api/response";

/**
 * Stripe-compatible payment webhook.
 *
 * Architecture: the payment provider posts an event, we verify its signature
 * with STRIPE_WEBHOOK_SECRET, then idempotently fulfil the order through
 * fulfillExternalOrder (safe to replay). Without the secret the endpoint
 * reports 501 instead of pretending a payment succeeded.
 */
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    return fail(
      "Payment webhook is not configured. Set STRIPE_WEBHOOK_SECRET to enable it.",
      501,
    );
  }

  const signatureHeader = request.headers.get("stripe-signature") ?? "";
  const payload = await request.text();

  const parts = signatureHeader.split(",").reduce<Record<string, string>>((acc, part) => {
    const [key, ...rest] = part.split("=");
    if (key && rest.length > 0) acc[key.trim()] = rest.join("=");
    return acc;
  }, {});

  const timestamp = parts.t;
  const received = parts.v1;
  if (!timestamp || !received) return fail("Invalid signature header.", 400);

  const age = Math.abs(Date.now() / 1000 - Number(timestamp));
  if (!Number.isFinite(age) || age > 300) {
    return fail("Signature timestamp is outside the tolerance window.", 400);
  }

  const expected = createHmac("sha256", secret)
    .update(`${timestamp}.${payload}`)
    .digest("hex");
  const expectedBuf = Buffer.from(expected);
  const receivedBuf = Buffer.from(received);
  if (
    expectedBuf.length !== receivedBuf.length ||
    !timingSafeEqual(expectedBuf, receivedBuf)
  ) {
    return fail("Invalid signature.", 400);
  }

  let event: {
    type?: string;
    data?: {
      object?: {
        id?: string;
        amount_total?: number;
        currency?: string;
        metadata?: Record<string, string>;
      };
    };
  };
  try {
    event = JSON.parse(payload);
  } catch {
    return fail("Invalid JSON payload.", 400);
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data?.object;
    const userId = session?.metadata?.userId;
    const courseId = session?.metadata?.courseId;
    if (!userId || !courseId || !session?.id) {
      return fail("Missing order metadata.", 422);
    }
    try {
      const result = await fulfillExternalOrder({
        userId,
        courseId,
        provider: "stripe",
        providerRef: session.id,
        amountCents: session.amount_total ?? 0,
        currency: session.currency?.toUpperCase(),
      });
      return ok({ received: true, ...result });
    } catch (error) {
      console.error("[webhook] fulfilment failed", error);
      return serverError("Could not fulfil the order.");
    }
  }

  return ok({ received: true, handled: false });
}
