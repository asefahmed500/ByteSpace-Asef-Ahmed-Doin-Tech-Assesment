import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata: Metadata = { title: "Terms of Service — ByteSpace" };

const sections = [
  {
    title: "Your account",
    body: "You are responsible for the credentials on your account and for activity under it. Keep your password private and revoke sessions you don't recognize from Account settings. Suspended accounts cannot sign in.",
  },
  {
    title: "Courses and access",
    body: "Enrolling grants a personal, lifetime license to view a course's lessons. It does not grant permission to redistribute, resell or reproduce course content. Creators retain ownership of their content and grant ByteSpace a license to host and display it on the platform.",
  },
  {
    title: "Reviews and user content",
    body: "Only enrolled learners can review a course, one review each. Reviews, profiles and support messages must not contain unlawful, hateful, deceptive or infringing material. We may remove content and accounts that violate these rules.",
  },
  {
    title: "Payments",
    body: "Prices are shown at checkout. This deployment may run in a demo payment mode where orders are recorded without charging a card. Real payments, refunds and receipts are handled by the configured payment provider. Never share card details in support messages.",
  },
  {
    title: "Creator content",
    body: "Creators are responsible for the accuracy and rights of what they publish. Courses can be unpublished or archived by their creator or by platform administrators.",
  },
  {
    title: "Availability and liability",
    body: "The service is provided as-is. We work to keep it available and your data intact, but we are not liable for indirect damages to the extent permitted by law. Courses are educational content, not professional advice.",
  },
  {
    title: "Changes",
    body: "We may update these terms as the product evolves. Continued use after an update means you accept the new terms.",
  },
];

export default function TermsPage() {
  return (
    <main className="relative bg-white">
      <Header />
      <section className="relative overflow-hidden bg-persian pb-20">
        <div className="bg-blueprint absolute inset-0" aria-hidden />
        <div className="relative z-[2] mx-auto w-full max-w-[1200px] px-6 pt-[172px]">
          <h1 className="font-poppins text-[clamp(26px,3.4vw,36px)] leading-[1.2] font-semibold tracking-[-0.01em] text-sg-50">
            Terms of Service
          </h1>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[780px] px-6 py-16">
        <p className="mb-8 text-[14px] text-sg-400">Last updated: December 2026</p>
        <div className="flex flex-col gap-8">
          {sections.map((section) => (
            <div key={section.title}>
              <h2 className="font-poppins text-[20px] font-semibold text-sg-950">{section.title}</h2>
              <p className="mt-2 text-[16px] leading-[1.7] text-sg-700">{section.body}</p>
            </div>
          ))}
        </div>
      </section>
      <Footer />
    </main>
  );
}
