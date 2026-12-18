import type { Metadata } from "next";
import Link from "next/link";
import SectionHeader from "@/components/layout/SectionHeader";
import { CourseForm } from "@/components/studio/CourseForm";
import { requireRole } from "@/lib/auth/session";

export const metadata: Metadata = { title: "New Course — ByteSpace Studio" };

export default async function NewCoursePage() {
  await requireRole(["creator", "admin"], "/studio/courses/new");

  return (
    <div className="flex flex-col">
      <SectionHeader
        title="Create a course"
        subtitle="Start with the basics. You can add modules and lessons after creating it."
        actions={
          <Link
            href="/studio"
            className="text-[15px] font-medium text-persian hover:underline"
          >
            ← Back to studio
          </Link>
        }
      />
      <div className="max-w-[860px]">
        <CourseForm mode="create" />
      </div>
    </div>
  );
}
