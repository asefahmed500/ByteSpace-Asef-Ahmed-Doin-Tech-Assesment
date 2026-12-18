import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { ContactForm } from "@/components/support/ContactForm";

export const metadata: Metadata = {
  title: "Contact — ByteSpace",
  description: "Get in touch with the ByteSpace team.",
};

export default function ContactPage() {
  return (
    <main className="relative bg-white">
      <Header />

      <section className="relative overflow-hidden bg-persian pb-20">
        <div className="bg-blueprint absolute inset-0" aria-hidden />
        <div className="relative z-[2] mx-auto flex w-full max-w-[1200px] flex-col gap-4 px-6 pt-[172px]">
          <h1 className="font-poppins text-[clamp(26px,3.4vw,36px)] leading-[1.2] font-semibold tracking-[-0.01em] text-sg-50">
            Contact us
          </h1>
          <p className="max-w-[560px] text-[16px] leading-[1.6] text-sg-50 sm:text-[18px]">
            Questions about a course, your account, or becoming a creator? Send us a
            message and the team will get back to you by email.
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[860px] px-6 py-16">
        <div className="rounded-[24px] border border-sg-200 bg-white p-6 sm:p-10">
          <ContactForm />
        </div>
      </section>

      <Footer />
    </main>
  );
}
