import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Help Center — ByteSpace",
  description: "Answers to common questions about ByteSpace.",
};

const faqs = [
  {
    question: "How do I enroll in a course?",
    answer:
      "Open a course page and choose Enroll Now. Free courses enroll instantly; paid courses go through checkout. You need an account to enroll.",
  },
  {
    question: "Where can I find the courses I bought?",
    answer:
      "Everything you're enrolled in lives on your dashboard. Use Continue on a course to jump back to the next unfinished lesson.",
  },
  {
    question: "How is my progress tracked?",
    answer:
      "Each lesson you mark as completed is saved to your enrollment. Your progress percentage, dashboard and certificate all come from that record.",
  },
  {
    question: "Can I leave a review?",
    answer:
      "Yes, once you're enrolled. You can write one review per course and edit or delete it later from the course reviews page.",
  },
  {
    question: "How do I become a creator?",
    answer:
      "Apply from the Become a Creator page. An admin reviews applications, and once approved you get access to the Creator Studio.",
  },
  {
    question: "I forgot my password. What now?",
    answer:
      "Use the Forgot password link on the sign-in page. Reset links expire after 30 minutes and sign out every existing session when used.",
  },
  {
    question: "How do certificates work?",
    answer:
      "Complete every lesson in a course and a certificate becomes available from your dashboard. It includes your name, the course, the completion date and a certificate ID.",
  },
  {
    question: "How are payments handled?",
    answer:
      "This deployment runs a demo payment mode that records orders without charging a card. In production, a payment provider is configured behind the same checkout flow. Contact support if an order looks wrong.",
  },
];

export default function HelpPage() {
  return (
    <main className="relative bg-white">
      <Header />

      <section className="relative overflow-hidden bg-persian pb-20">
        <div className="bg-blueprint absolute inset-0" aria-hidden />
        <div className="relative z-[2] mx-auto flex w-full max-w-[1200px] flex-col gap-4 px-6 pt-[172px]">
          <h1 className="font-poppins text-[clamp(26px,3.4vw,36px)] leading-[1.2] font-semibold tracking-[-0.01em] text-sg-50">
            Help Center
          </h1>
          <p className="max-w-[560px] text-[16px] leading-[1.6] text-sg-50 sm:text-[18px]">
            Quick answers about courses, accounts, creators and certificates.
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[860px] px-6 py-16">
        <div className="flex flex-col gap-4">
          {faqs.map((faq) => (
            <details
              key={faq.question}
              className="group rounded-2xl border border-sg-200 bg-white p-5 open:border-sg-300"
            >
              <summary className="cursor-pointer list-none text-[16px] font-medium text-sg-950 marker:hidden">
                <span className="flex items-center justify-between gap-4">
                  {faq.question}
                  <span aria-hidden className="text-[20px] text-sg-400 transition-transform group-open:rotate-45">
                    +
                  </span>
                </span>
              </summary>
              <p className="mt-3 text-[15px] leading-[1.7] text-sg-700">{faq.answer}</p>
            </details>
          ))}
        </div>

        <div className="mt-10 rounded-2xl bg-sg-50 p-6">
          <p className="text-[16px] font-medium text-sg-950">Still stuck?</p>
          <p className="mt-1 text-[15px] leading-[1.6] text-sg-700">
            Send us a message and we&rsquo;ll get back to you by email.
          </p>
          <Link
            href="/contact"
            className="mt-4 inline-flex h-[42px] items-center rounded-[21px] bg-electric px-5 text-[15px] font-medium text-sg-950"
          >
            Contact support
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}
