import { prisma } from "@/lib/prisma";

export async function DELETE(
  _request: Request,
  context: RouteContext<"/api/posts/[id]">,
) {
  const { id } = await context.params;
  if (!/^[1-9]\d*$/.test(id) || Number(id) > 2_147_483_647) {
    return Response.json({ error: "Invalid post ID." }, { status: 400 });
  }

  try {
    // The primary key limits the deletion to one row, even on concurrent requests.
    const { count } = await prisma.post.deleteMany({ where: { id: Number(id) } });
    if (count === 0) {
      return Response.json({ error: "Post not found." }, { status: 404 });
    }
    return new Response(null, { status: 204 });
  } catch (error) {
    console.error("Failed to delete post", error);
    return Response.json({ error: "Unable to delete post." }, { status: 500 });
  }
}
