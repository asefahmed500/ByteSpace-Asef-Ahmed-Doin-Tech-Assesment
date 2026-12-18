import type { MetadataRoute } from "next";
import { listCourses } from "@/lib/services/courses";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const { items } = await listCourses({ pageSize: 500 }).catch(() => ({
    items: [] as { slug: string }[],
  }));

  const staticRoutes = [
    "",
    "/courses",
    "/creators",
    "/about",
    "/help",
    "/contact",
    "/login",
    "/register",
    "/privacy",
    "/terms",
  ];

  return [
    ...staticRoutes.map((route) => ({
      url: `${base}${route}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: route === "" ? 1 : 0.7,
    })),
    ...items.map((course) => ({
      url: `${base}/courses/${course.slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
