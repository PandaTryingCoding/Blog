import { toPostListItemDto } from "@/lib/dto";
import { listPublishedPosts } from "@/lib/posts";
import { getSiteUrl, siteConfig } from "@/lib/site";

export const revalidate = 60;

export async function GET() {
  const { data } = await listPublishedPosts({ limit: 50 });
  const site = getSiteUrl();
  const items = data
    .map((post) => {
      const dto = toPostListItemDto(post);
      return `<item>
  <title><![CDATA[${dto.title}]]></title>
  <link>${dto.url}</link>
  <guid>${dto.url}</guid>
  <description><![CDATA[${dto.description}]]></description>
  ${dto.publishedAt ? `<pubDate>${new Date(dto.publishedAt).toUTCString()}</pubDate>` : ""}
</item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0">
<channel>
  <title>${siteConfig.title}</title>
  <link>${site}</link>
  <description>${siteConfig.description}</description>
  ${items}
</channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
    },
  });
}
