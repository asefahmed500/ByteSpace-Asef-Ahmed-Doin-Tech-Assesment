import Image from "next/image";
import Link from "next/link";
import type { CreatorCardDTO } from "@/lib/services/creators";

export default function CreatorCard({ creator }: { creator: CreatorCardDTO }) {
  return (
    <Link
      href={`/creators/${creator.slug}`}
      className="group flex w-full max-w-[373px] flex-col gap-5 rounded-[24px] border border-sg-200 bg-white p-6 transition-shadow hover:shadow-[0_24px_72px_rgba(4,8,25,0.10)]"
    >
      <div className="flex items-center gap-4">
        <Image
          src={creator.avatar}
          alt=""
          width={64}
          height={64}
          className="size-16 rounded-2xl object-cover"
        />
        <div className="min-w-0">
          <h3 className="truncate font-poppins text-[20px] leading-[1.2] font-semibold tracking-[-0.01em] text-sg-950 group-hover:text-persian">
            {creator.name}
          </h3>
          <p className="truncate text-[14px] leading-[1.6] text-sg-700">
            {creator.headline || "Creator"}
          </p>
        </div>
      </div>

      <p className="line-clamp-2 min-h-[44px] text-[14px] leading-[1.6] text-sg-700">
        {creator.bio || "Explore this creator's courses on ByteSpace."}
      </p>

      <dl className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-sg-100 pt-4 text-[13px]">
        <div className="flex items-center gap-1.5">
          <dt className="text-sg-400">Courses</dt>
          <dd className="font-medium text-sg-950">{creator.courseCount}</dd>
        </div>
        <div className="flex items-center gap-1.5">
          <dt className="text-sg-400">Students</dt>
          <dd className="font-medium text-sg-950">{creator.studentCount}</dd>
        </div>
        <div className="flex items-center gap-1.5">
          <dt className="text-sg-400">Followers</dt>
          <dd className="font-medium text-sg-950">{creator.followerCount}</dd>
        </div>
      </dl>
    </Link>
  );
}
