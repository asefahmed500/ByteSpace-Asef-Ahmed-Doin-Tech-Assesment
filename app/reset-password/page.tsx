import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = { title: "Choose a New Password — ByteSpace" };

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  return (
    <main className="relative min-h-screen bg-persian">
      <div className="bg-blueprint absolute inset-0" aria-hidden />
      <Header logoOnly />

      <div className="relative z-[2] mx-auto w-full max-w-[579px] px-6 pt-[140px] pb-16">
        <div className="rounded-[24px] bg-white p-6 sm:p-12">
          <h1 className="font-poppins text-[clamp(28px,4vw,40px)] leading-[1.2] font-semibold tracking-[-0.01em] text-sg-950">
            Choose a new password
          </h1>
          <p className="mt-2 mb-8 text-[16px] leading-[1.6] text-sg-700">
            Reset links expire after 30 minutes and can only be used once.
          </p>
          {token ? (
            <ResetPasswordForm token={token} />
          ) : (
            <div className="flex flex-col gap-4">
              <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[14px] text-red-700">
                This link is missing its reset token.
              </p>
              <Link href="/forgot-password" className="text-[15px] font-medium text-persian hover:underline">
                Request a new reset link
              </Link>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
