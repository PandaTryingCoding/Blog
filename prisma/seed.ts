import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const seedPosts = [
  {
    slug: "designing-reusable-react-components",
    title: "Designing Reusable React Components for Product Teams",
    description:
      "A practical framework for building components that scale across teams and product surfaces.",
    publishedAt: new Date("2026-08-01T00:00:00.000Z"),
    tags: ["React", "Components", "Architecture"],
    readingMinutes: 5,
    featured: true,
    content: [
      "Reusable components are more than shared UI. They need clear APIs, predictable behavior, and constraints that support long-term maintainability.",
      "When I design components, I start by identifying which parts should be opinionated and which should stay flexible. This keeps product teams moving quickly without creating an unbounded API surface.",
      "A strong component system balances developer experience, accessibility, and consistency. Over time, that translates into faster delivery and fewer regressions.",
    ].join("\n\n"),
  },
  {
    slug: "thinking-about-frontend-architecture",
    title: "How I Think About Frontend Architecture in Growing Applications",
    description:
      "A concise look at organizing code, state, and UI boundaries as products become more complex.",
    publishedAt: new Date("2026-07-01T00:00:00.000Z"),
    tags: ["Architecture", "TypeScript", "Scalability"],
    readingMinutes: 6,
    featured: false,
    content: [
      "Frontend architecture becomes critical when product complexity starts to outgrow ad hoc patterns. Clear boundaries help teams ship faster and reason about change with less risk.",
      "I usually focus on separating domain logic, presentation, and data concerns early. That makes it easier to evolve workflows without rewriting entire features.",
      "Good architecture should simplify product development. If it increases friction without clear benefit, it probably needs to be rethought.",
    ].join("\n\n"),
  },
  {
    slug: "building-for-performance-and-ux",
    title: "Building Interfaces That Feel Fast",
    description:
      "Performance is not only a metric. It is also how quickly and confidently users can move through the product.",
    publishedAt: new Date("2026-06-01T00:00:00.000Z"),
    tags: ["Performance", "UX", "Next.js"],
    readingMinutes: 4,
    featured: false,
    content: [
      "Users experience performance through motion, feedback, responsiveness, and the ability to continue their task without interruption.",
      "I prioritize efficient rendering, clear loading states, and thoughtful information hierarchy. Together, these choices improve both real and perceived performance.",
      "Fast interfaces are usually the result of many small decisions made consistently across product design and engineering.",
    ].join("\n\n"),
  },
];

async function main() {
  const authorId = process.env.SEED_AUTHOR_ID;

  if (!authorId) {
    throw new Error(
      "Set SEED_AUTHOR_ID in .env.local to your Clerk user id before seeding.",
    );
  }

  for (const post of seedPosts) {
    const created = await prisma.post.upsert({
      where: { slug: post.slug },
      update: {
        title: post.title,
        description: post.description,
        content: post.content,
        status: "published",
        publishedAt: post.publishedAt,
        readingMinutes: post.readingMinutes,
        featured: post.featured,
        authorId,
      },
      create: {
        slug: post.slug,
        title: post.title,
        description: post.description,
        content: post.content,
        status: "published",
        publishedAt: post.publishedAt,
        readingMinutes: post.readingMinutes,
        featured: post.featured,
        authorId,
      },
    });

    await prisma.postTag.deleteMany({ where: { postId: created.id } });

    for (const name of post.tags) {
      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const tag = await prisma.tag.upsert({
        where: { slug },
        create: { name, slug },
        update: { name },
      });

      await prisma.postTag.create({
        data: { postId: created.id, tagId: tag.id },
      });
    }
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
