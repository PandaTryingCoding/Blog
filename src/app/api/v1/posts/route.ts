import { NextResponse } from "next/server";
import { toPostListItemDto } from "@/lib/dto";
import { listPublishedPosts } from "@/lib/posts";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const limit = Number(searchParams.get("limit") ?? 10);
  const offset = Number(searchParams.get("offset") ?? 0);
  const tag = searchParams.get("tag") ?? undefined;
  const featured = searchParams.get("featured") === "true";

  const { data, total } = await listPublishedPosts({
    limit: Number.isFinite(limit) ? limit : 10,
    offset: Number.isFinite(offset) ? offset : 0,
    tag,
    featured: featured || undefined,
  });

  return NextResponse.json({
    data: data.map(toPostListItemDto),
    meta: {
      total,
      limit: Math.min(Math.max(Number.isFinite(limit) ? limit : 10, 1), 50),
      offset: Math.max(Number.isFinite(offset) ? offset : 0, 0),
    },
  });
}
