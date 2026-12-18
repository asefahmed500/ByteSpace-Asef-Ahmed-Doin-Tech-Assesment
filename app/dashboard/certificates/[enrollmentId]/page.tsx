import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/dashboard/PrintButton";
import { requireUser } from "@/lib/auth/session";
import { getCertificate } from "@/lib/services/enrollments";
import { formatDate } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Certificate — ByteSpace" };

export default async function CertificatePage({
  params,
}: {
  params: Promise<{ enrollmentId: string }>;
}) {
  const { enrollmentId } = await params;
  const user = await requireUser("/dashboard/certificates");
  const certificate = await getCertificate(user.id, enrollmentId, user.name);
  if (!certificate) notFound();

  return (
    <main className="min-h-screen">
      <div className="mx-auto w-full max-w-[960px] print:max-w-none print:p-0">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 print:hidden">
          <Link
            href="/dashboard/certificates"
            className="text-[15px] font-medium text-persian hover:underline"
          >
            ← Back to certificates
          </Link>
          <PrintButton />
        </div>

        <article className="relative overflow-hidden rounded-[24px] border-[10px] border-persian bg-white px-8 py-12 text-center sm:px-16 sm:py-16 print:rounded-none print:border-[8px] print:shadow-none">
          <div className="bg-blueprint pointer-events-none absolute inset-0 opacity-[0.06]" aria-hidden />

          <div className="relative flex flex-col items-center gap-8">
            <div className="flex items-center gap-2">
              <Image src="/assets/logo-mark.svg" alt="" width={29} height={32} />
              <span className="font-clash text-[24px] font-bold text-sg-950">ByteSpace</span>
            </div>

            <div className="flex flex-col gap-2">
              <p className="text-[13px] font-medium uppercase tracking-[0.2em] text-persian">
                Certificate of completion
              </p>
              <p className="text-[16px] text-sg-700">This certifies that</p>
            </div>

            <h1 className="font-poppins text-[clamp(28px,5vw,44px)] leading-[1.2] font-semibold tracking-[-0.01em] text-sg-950">
              {certificate.learnerName}
            </h1>

            <p className="text-[16px] text-sg-700">has successfully completed</p>

            <h2 className="max-w-[620px] font-poppins text-[clamp(20px,3.4vw,28px)] leading-[1.3] font-semibold text-persian">
              {certificate.courseTitle}
            </h2>

            <div className="mt-6 flex w-full flex-wrap items-end justify-between gap-6 border-t border-sg-200 pt-6 text-left">
              <div className="flex flex-col gap-0.5">
                <span className="text-[12px] uppercase tracking-[0.1em] text-sg-400">
                  Completed
                </span>
                <span className="text-[15px] font-medium text-sg-950">
                  {formatDate(certificate.completedAt)}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[12px] uppercase tracking-[0.1em] text-sg-400">
                  Certificate ID
                </span>
                <span className="font-mono text-[13px] text-sg-700">
                  {certificate.enrollmentId.toUpperCase()}
                </span>
              </div>
              <div className="flex flex-col gap-0.5 text-right">
                <span className="text-[12px] uppercase tracking-[0.1em] text-sg-400">
                  Issued by
                </span>
                <span className="text-[15px] font-medium text-sg-950">ByteSpace</span>
              </div>
            </div>
          </div>
        </article>
      </div>
    </main>
  );
}
