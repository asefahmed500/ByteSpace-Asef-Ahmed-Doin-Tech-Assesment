import { connectDB } from "@/lib/db/connect";
import { SupportMessage } from "@/lib/db/models";

export async function createSupportMessage(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<void> {
  await connectDB();
  await SupportMessage.create(input);
}
