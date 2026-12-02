import { MetadataRoute } from "next";
import { getCategories, getProducts, getPublishedBlogs, getWellnessNeeds } from "@/lib/api";
import { getSiteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

async function fetchWithTimeout<T>(promise: Promise<T>, timeoutMs = 4000, fallback: T): Promise<T> {
  let timer: ReturnType<typeof setTimeout>;
  const timeoutPromise = new Promise<T>((resolve) => {
    timer = setTimeout(() => resolve(fallback), timeoutMs);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timer));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}`, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${baseUrl}/shop`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${baseUrl}/blog`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${baseUrl}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${baseUrl}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/terms-and-conditions`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/privacy-policy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${baseUrl}/refund-policy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];

  const [products, categories, wellnessNeeds, blogs] = await Promise.all([
    fetchWithTimeout(getProducts(), 4000, []).catch(() => []),
    fetchWithTimeout(getCategories(), 4000, []).catch(() => []),
    fetchWithTimeout(getWellnessNeeds(), 4000, []).catch(() => []),
    fetchWithTimeout(getPublishedBlogs(), 4000, []).catch(() => []),
  ]);

  const categoryRoutes: MetadataRoute.Sitemap = Array.isArray(categories)
    ? categories
        .filter((c) => Boolean(c?.name))
        .map((c) => ({
          url: `${baseUrl}/shop?category=${encodeURIComponent(c.name || "")}`,
          lastModified: now,
          changeFrequency: "weekly" as const,
          priority: 0.85,
        }))
    : [];

  const wellnessRoutes: MetadataRoute.Sitemap = Array.isArray(wellnessNeeds)
    ? wellnessNeeds
        .filter((w) => Boolean(w?.name))
        .map((w) => ({
          url: `${baseUrl}/shop?wellnessNeed=${encodeURIComponent(w.name || "")}`,
          lastModified: now,
          changeFrequency: "weekly" as const,
          priority: 0.85,
        }))
    : [];

  const productRoutes: MetadataRoute.Sitemap = Array.isArray(products)
    ? products
        .filter((p) => p && p.id && (!p.approvalStatus || p.approvalStatus === "Approved"))
        .map((product) => {
          const dateStr = product.updatedAt || product.createdAt;
          const parsedDate = dateStr ? new Date(dateStr) : now;
          const validDate = isNaN(parsedDate.getTime()) ? now : parsedDate;

          return {
            url: `${baseUrl}/shop/${product.id}`,
            lastModified: validDate,
            changeFrequency: "weekly" as const,
            priority: 0.8,
          };
        })
    : [];

  const blogRoutes: MetadataRoute.Sitemap = Array.isArray(blogs)
    ? blogs
        .filter((b) => b && b.id && b.isPublished !== false && b.isApproved !== false)
        .map((blog) => {
          const dateStr = blog.updatedAt || blog.createdAt;
          const parsedDate = dateStr ? new Date(dateStr) : now;
          const validDate = isNaN(parsedDate.getTime()) ? now : parsedDate;

          return {
            url: `${baseUrl}/blog/${blog.id}`,
            lastModified: validDate,
            changeFrequency: "weekly" as const,
            priority: 0.7,
          };
        })
    : [];

  return [
    ...staticRoutes,
    ...categoryRoutes,
    ...wellnessRoutes,
    ...productRoutes,
    ...blogRoutes,
  ];
}
