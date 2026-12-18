import { PAGE_SIZE } from "@/lib/constants";

export type Pagination = {
  page: number;
  pageSize: number;
  skip: number;
};

export function parsePagination(
  params: { page?: string | string[] },
  pageSize = PAGE_SIZE,
): Pagination {
  const raw = Array.isArray(params.page) ? params.page[0] : params.page;
  const parsed = Number.parseInt(raw ?? "1", 10);
  const page = Number.isFinite(parsed) && parsed > 0 ? Math.min(parsed, 10_000) : 1;
  return { page, pageSize, skip: (page - 1) * pageSize };
}

export function pageCount(total: number, pageSize: number): number {
  return Math.max(1, Math.ceil(total / pageSize));
}

export function pageNumbers(current: number, total: number, window = 2): number[] {
  const start = Math.max(1, current - window);
  const end = Math.min(total, current + window);
  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
}

/** Build a URL preserving existing query params while overriding some. */
export function buildQuery(
  basePath: string,
  current: Record<string, string | string[] | undefined>,
  overrides: Record<string, string | number | undefined>,
): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(current)) {
    if (value === undefined || Array.isArray(value)) continue;
    if (value) params.set(key, value);
  }
  for (const [key, value] of Object.entries(overrides)) {
    if (value === undefined || value === "") params.delete(key);
    else params.set(key, String(value));
  }
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}
