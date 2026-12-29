import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const ids = new URL(request.url).searchParams.getAll("userId");
  const userId = ids.length ? Number(ids[0]) : undefined;

  if (
    ids.length > 1 ||
    (userId !== undefined && (!/^[1-9]\d*$/.test(ids[0]) || userId > 2_147_483_647))
  ) {
    return Response.json(
      { error: "Provide a single userId between 1 and 2147483647." },
      { status: 400 },
    );
  }

  try {
    const posts = await prisma.post.findMany({
      where: userId === undefined ? {} : { userId },
      orderBy: { id: "asc" },
      include: { user: { select: { id: true, name: true, username: true } } },
    });
    return Response.json(posts);
  } catch (error) {
    console.error("Failed to load posts", error);
    return Response.json({ error: "Unable to load posts." }, { status: 500 });
  }
}
