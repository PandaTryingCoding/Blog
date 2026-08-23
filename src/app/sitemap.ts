import type { MetadataRoute } from "next";
import { listPublishedPosts, listTagsWithCounts } from "@/lib/posts";
import { getSiteUrl } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = getSiteUrl();
  const [{ data }, tags] = await Promise.all([
    listPublishedPosts({ limit: 50 }),
    listTagsWithCounts(),
  ]);

  return [
    {
      url: site,
      lastModified: new Date(),
    },
    ...data.map((post) => ({
      url: `${site}/posts/${post.slug}`,
      lastModified: post.updatedAt,
    })),
    ...tags.map((tag) => ({
      url: `${site}/tags/${tag.slug}`,
      lastModified: new Date(),
    })),
  ];
}
