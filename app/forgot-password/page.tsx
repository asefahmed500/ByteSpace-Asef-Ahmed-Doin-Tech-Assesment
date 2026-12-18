import type { Metadata } from "next";
import Header from "@/components/Header";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export const metadata: Metadata = { title: "Reset Password — ByteSpace" };

export default function ForgotPasswordPage() {
  return (
    <main className="relative min-h-screen bg-persian">
      <div className="bg-blueprint absolute inset-0" aria-hidden />
      <Header logoOnly />

      <div className="relative z-[2] mx-auto w-full max-w-[579px] px-6 pt-[140px] pb-16">
        <div className="rounded-[24px] bg-white p-6 sm:p-12">
          <h1 className="font-poppins text-[clamp(28px,4vw,40px)] leading-[1.2] font-semibold tracking-[-0.01em] text-sg-950">
            Forgot password?
          </h1>
          <p className="mt-2 mb-8 text-[16px] leading-[1.6] text-sg-700">
            Enter the email you signed up with and we&rsquo;ll create a secure reset link.
          </p>
          <ForgotPasswordForm />
        </div>
      </div>
    </main>
  );
}
