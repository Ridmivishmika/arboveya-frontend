import { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteUrl();

  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/shop", "/blog", "/about", "/contact"],
      disallow: [
        "/admin/",
        "/seller/",
        "/buyer/",
        "/account/",
        "/profile",
        "/cart",
        "/checkout",
        "/login",
        "/register",
        "/api/",
      ],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
