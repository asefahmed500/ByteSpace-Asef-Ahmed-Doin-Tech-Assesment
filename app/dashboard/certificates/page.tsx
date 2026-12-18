import type { Metadata } from "next";
import Link from "next/link";
import SectionHeader from "@/components/layout/SectionHeader";
import { requireUser } from "@/lib/auth/session";
import { listMyCertificates } from "@/lib/services/enrollments";
import { formatDate } from "@/lib/utils/format";

export const metadata: Metadata = { title: "Certificates — ByteSpace" };

export default async function CertificatesPage() {
  const user = await requireUser("/dashboard/certificates");
  const certificates = await listMyCertificates(user.id, user.name);

  return (
    <div className="flex flex-col">
      <SectionHeader
        title="Certificates"
        subtitle="Every certificate you earned by completing a course."
      />
      {certificates.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2">
          {certificates.map((certificate) => (
            <article
              key={certificate.enrollmentId}
              className="flex flex-col gap-3 rounded-[24px] border border-sg-200 bg-white p-6"
            >
              <span className="w-fit rounded-full bg-electric px-3 py-1 text-[11px] font-medium text-sg-950">
                Certificate of completion
              </span>
              <h2 className="font-poppins text-[20px] leading-[1.3] font-semibold text-sg-950">
                {certificate.courseTitle}
              </h2>
              <p className="text-[14px] text-sg-700">
                Completed on {formatDate(certificate.completedAt)}
              </p>
              <Link
                href={`/dashboard/certificates/${certificate.enrollmentId}`}
                className="mt-2 flex h-[40px] w-fit items-center rounded-[20px] border border-sg-200 px-4 text-[14px] font-medium text-sg-700 transition-colors hover:border-sg-300"
              >
                View certificate
              </Link>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-[24px] border border-sg-200 bg-sg-50 p-10 text-center">
          <p className="text-[16px] leading-[1.6] text-sg-700">
            No certificates yet. Complete a course to earn yours.
          </p>
          <Link
            href="/dashboard"
            className="mt-4 inline-flex h-[42px] items-center rounded-[21px] bg-electric px-5 text-[15px] font-medium text-sg-950"
          >
            Go to my courses
          </Link>
        </div>
      )}
    </div>
  );
}
