import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/account/", "/collection/", "/wishlist/", "/price-review/"] },
    sitemap: "/sitemap.xml",
  };
}
