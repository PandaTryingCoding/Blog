import { NextResponse } from "next/server";
import { listTagsWithCounts } from "@/lib/posts";

export async function GET() {
  const tags = await listTagsWithCounts();

  return NextResponse.json({
    data: tags.map((tag) => ({
      name: tag.name,
      slug: tag.slug,
      count: tag._count.posts,
    })),
  });
}
