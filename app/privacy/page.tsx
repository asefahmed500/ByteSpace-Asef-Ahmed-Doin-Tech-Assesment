import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata: Metadata = { title: "Privacy Policy — ByteSpace" };

const sections = [
  {
    title: "What we collect",
    body: "Account details you provide (name, email, password hash, avatar choice, headline and bio), the courses you enroll in, your lesson progress, reviews you write, orders, newsletter subscriptions, and messages you send to support. We also store session records (device information and IP address) to keep accounts secure.",
  },
  {
    title: "How we use it",
    body: "To operate the platform: sign you in, track learning progress, issue certificates, show reviews, process orders, send in-app notifications, and respond to support requests. We do not sell personal data.",
  },
  {
    title: "Passwords and sessions",
    body: "Passwords are stored only as salted scrypt hashes. Sessions are random tokens kept in an httpOnly cookie; only a hash of each token is stored server-side, and sessions expire automatically.",
  },
  {
    title: "Cookies",
    body: "ByteSpace uses a single essential cookie for authentication. It contains an opaque session token, is httpOnly, sameSite=lax, and secure in production. No advertising or third-party tracking cookies are used.",
  },
  {
    title: "Your choices",
    body: "You can update your profile, change your password, revoke active sessions from Account settings, and unsubscribe from the newsletter. Deleting your account removes your data on request via support.",
  },
  {
    title: "Retention",
    body: "Sessions and reset tokens expire automatically. Learning records and orders are kept while your account is active so certificates and purchases remain verifiable.",
  },
];

export default function PrivacyPage() {
  return (
    <main className="relative bg-white">
      <Header />
      <section className="relative overflow-hidden bg-persian pb-20">
        <div className="bg-blueprint absolute inset-0" aria-hidden />
        <div className="relative z-[2] mx-auto w-full max-w-[1200px] px-6 pt-[172px]">
          <h1 className="font-poppins text-[clamp(26px,3.4vw,36px)] leading-[1.2] font-semibold tracking-[-0.01em] text-sg-50">
            Privacy Policy
          </h1>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[780px] px-6 py-16">
        <p className="mb-8 text-[14px] text-sg-400">Last updated: December 2026</p>
        <div className="flex flex-col gap-8">
          {sections.map((section) => (
            <div key={section.title} id={section.title.toLowerCase().includes("cookies") ? "cookies" : undefined}>
              <h2 className="font-poppins text-[20px] font-semibold text-sg-950">{section.title}</h2>
              <p className="mt-2 text-[16px] leading-[1.7] text-sg-700">{section.body}</p>
            </div>
          ))}
          <p className="rounded-2xl bg-sg-50 p-5 text-[15px] leading-[1.6] text-sg-700">
            Questions about your data? <a href="/contact" className="font-medium text-persian hover:underline">Contact us</a>.
          </p>
        </div>
      </section>
      <Footer />
    </main>
  );
}
