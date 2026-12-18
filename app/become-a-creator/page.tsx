import type { Metadata } from "next";
import Link from "next/link";
import AppPageShell from "@/components/layout/AppPageShell";
import { CreatorApplicationForm } from "@/components/creators/CreatorApplicationForm";
import { requireUser } from "@/lib/auth/session";
import { getMyApplication } from "@/lib/services/creators";
import { formatDate } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Become a Creator — ByteSpace" };

const benefits = [
  "Publish courses with a full editor: modules, lessons, previews and pricing.",
  "Track students, ratings and revenue from your creator studio.",
  "Reach learners on a platform built for creators.",
];

export default async function BecomeCreatorPage() {
  const user = await requireUser("/become-a-creator");
  const application = await getMyApplication(user.id);
  const isCreator = user.role === "creator" || user.role === "admin";

  return (
    <AppPageShell
      title="Become a Creator"
      subtitle="Share what you know, build a course, and earn from your expertise."
      actions={
        <Link href="/dashboard" className="text-[15px] font-medium text-sg-50 hover:text-electric">
          ← Dashboard
        </Link>
      }
    >
      <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_420px]">
        <div className="flex flex-col gap-6">
          <h2 className="font-poppins text-[26px] font-semibold text-sg-950">
            Teach what you do best
          </h2>
          <ul className="flex flex-col gap-4">
            {benefits.map((benefit) => (
              <li key={benefit} className="flex items-start gap-3 text-[16px] leading-[1.6] text-sg-700">
                <span className="mt-1 flex size-6 shrink-0 items-center justify-center rounded-full bg-electric text-[12px] font-bold text-sg-950">
                  ✓
                </span>
                {benefit}
              </li>
            ))}
          </ul>
          <p className="text-[14px] leading-[1.6] text-sg-400">
            Applications are reviewed by the ByteSpace team. Approved creators get access
            to the studio and can start publishing immediately.
          </p>
        </div>

        <div className="rounded-[24px] border border-sg-200 bg-white p-6">
          {isCreator ? (
            <div className="flex flex-col gap-4">
              <h2 className="font-poppins text-[20px] font-semibold text-sg-950">
                You&rsquo;re a creator
              </h2>
              <p className="text-[15px] leading-[1.6] text-sg-700">
                Your studio is ready. Start a course or check your existing ones.
              </p>
              <Link
                href="/studio"
                className="flex h-[46px] w-fit items-center rounded-[24px] bg-electric px-6 text-[16px] font-medium text-sg-950"
              >
                Open creator studio
              </Link>
            </div>
          ) : application && application.status === "pending" ? (
            <div className="flex flex-col gap-3">
              <span className="w-fit rounded-full bg-amber-100 px-3 py-1 text-[12px] font-medium text-amber-800">
                Application pending
              </span>
              <h2 className="font-poppins text-[20px] font-semibold text-sg-950">
                We received your application
              </h2>
              <p className="text-[15px] leading-[1.6] text-sg-700">
                Submitted {formatDate(application.createdAt)}. You&rsquo;ll get a
                notification once it is reviewed.
              </p>
              <p className="rounded-xl bg-sg-50 p-3 text-[14px] leading-[1.6] text-sg-700">
                &ldquo;{application.motivation}&rdquo;
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <h2 className="font-poppins text-[20px] font-semibold text-sg-950">
                Apply to become a creator
              </h2>
              {application?.status === "rejected" ? (
                <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[13px] leading-[1.6] text-amber-800">
                  Your previous application was not approved
                  {application.reviewNote ? `: ${application.reviewNote}` : "."} You can apply again below.
                </p>
              ) : null}
              <CreatorApplicationForm />
            </div>
          )}
        </div>
      </div>
    </AppPageShell>
  );
}
