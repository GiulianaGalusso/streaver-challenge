import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, username: true },
      orderBy: [{ name: "asc" }, { id: "asc" }],
    });
    return Response.json(users);
  } catch (error) {
    console.error("Failed to load authors", error);
    return Response.json({ error: "Unable to load authors." }, { status: 500 });
  }
}
