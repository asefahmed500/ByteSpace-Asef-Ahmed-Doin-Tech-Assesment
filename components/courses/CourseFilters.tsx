"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

function SelectPill({
  label,
  value,
  options,
  onChange,
  icon,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  icon: React.ReactNode;
}) {
  return (
    <label className="relative flex h-12 items-center gap-1 rounded-[24px] border border-sg-200 bg-white px-4 text-[16px] leading-[1.2] font-medium text-sg-700 transition-colors focus-within:border-persian hover:border-sg-300">
      {icon}
      <span>{label}</span>
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="absolute inset-0 cursor-pointer appearance-none opacity-0"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </label>
  );
}

const levelOptions = [
  { value: "", label: "All levels" },
  { value: "Beginner", label: "Beginner" },
  { value: "Intermediate", label: "Intermediate" },
  { value: "Advanced", label: "Advanced" },
];

const sortOptions = [
  { value: "newest", label: "Most relevant" },
  { value: "rating", label: "Highest rated" },
  { value: "popular", label: "Most popular" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];

export function CourseFilters({
  categories,
}: {
  categories: { category: string; count: number }[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const update = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) params.set(key, value);
      else params.delete(key);
      params.delete("page");
      const qs = params.toString();
      router.push(qs ? `/courses?${qs}` : "/courses");
    },
    [router, searchParams],
  );

  const categoryValue = searchParams.get("category") ?? "";
  const levelValue = searchParams.get("level") ?? "";
  const sortValue = searchParams.get("sort") ?? "newest";
  const hasFilters = Boolean(
    searchParams.get("q") || categoryValue || levelValue || searchParams.get("sort"),
  );

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-4">
        <SelectPill
          label={levelValue || "Level"}
          value={levelValue}
          options={levelOptions}
          onChange={(value) => update("level", value)}
          icon={
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M4 20V10M12 20V4M20 20v-7" stroke="#242528" strokeWidth="2" strokeLinecap="round" />
            </svg>
          }
        />
        <SelectPill
          label={categoryValue || "Category"}
          value={categoryValue}
          options={[
            { value: "", label: "All categories" },
            ...categories.map((c) => ({
              value: c.category,
              label: `${c.category} (${c.count})`,
            })),
          ]}
          onChange={(value) => update("category", value)}
          icon={
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
              <circle cx="7" cy="7" r="4" stroke="#242528" strokeWidth="2" />
              <rect x="14" y="14" width="7" height="7" stroke="#242528" strokeWidth="2" />
              <path d="M14 4L21 11H14V4Z" fill="#242528" />
            </svg>
          }
        />
        {hasFilters ? (
          <button
            type="button"
            onClick={() => router.push("/courses")}
            className="flex h-12 items-center gap-1 rounded-[24px] px-4 text-[16px] font-medium text-persian hover:underline"
          >
            Clear filters
          </button>
        ) : null}
      </div>

      <SelectPill
        label={sortOptions.find((o) => o.value === sortValue)?.label ?? "Most relevant"}
        value={sortValue}
        options={sortOptions}
        onChange={(value) => update("sort", value === "newest" ? "" : value)}
        icon={
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden>
            <path d="M4 6H20M4 12H20M4 18H14" stroke="#242528" strokeWidth="2" strokeLinecap="round" />
          </svg>
        }
      />
    </div>
  );
}
