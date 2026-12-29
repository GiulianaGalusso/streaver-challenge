import "dotenv/config";
import { prisma } from "../src/lib/prisma";

async function fetchRows(resource: "users" | "posts") {
  const url = `https://jsonplaceholder.typicode.com/${resource}`;
  const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`${url} returned HTTP ${response.status}`);

  const rows: unknown = await response.json();
  if (!Array.isArray(rows) || rows.length === 0) {
    throw new Error(`Expected a non-empty array of ${resource}.`);
  }

  const ids = new Set<number>();
  return rows.map((row: unknown, index) => {
    if (!row || typeof row !== "object" || !("id" in row) || !isId(row.id)) {
      throw new Error(`Invalid ID in ${resource} at index ${index}.`);
    }
    if (ids.has(row.id)) throw new Error(`Duplicate ${resource} ID ${row.id}.`);
    ids.add(row.id);
    return { id: row.id, row };
  });
}

function isId(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) &&
    value > 0 && value <= 2_147_483_647;
}

function isText(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

async function seed() {
  const [userRows, postRows] = await Promise.all([
    fetchRows("users"),
    fetchRows("posts"),
  ]);

  const usernames = new Set<string>();
  const users = userRows.map(({ id, row }) => {
    if (
      !("name" in row) || !isText(row.name) ||
      !("username" in row) || !isText(row.username)
    ) {
      throw new Error(`Invalid user ${id}.`);
    }
    if (usernames.has(row.username)) {
      throw new Error(`Duplicate username for user ${id}.`);
    }
    usernames.add(row.username);
    return { id, name: row.name, username: row.username };
  });

  const userIds = new Set(users.map((user) => user.id));
  const posts = postRows.map(({ id, row }) => {
    if (
      !("title" in row) || !isText(row.title) ||
      !("body" in row) || !isText(row.body) ||
      !("userId" in row) || !isId(row.userId) || !userIds.has(row.userId)
    ) {
      throw new Error(`Invalid post or unknown author for post ${id}.`);
    }
    return { id, userId: row.userId, title: row.title, body: row.body };
  });

  await prisma.$transaction(async (tx) => {
    for (const { id, ...data } of users) {
      await tx.user.upsert({ where: { id }, create: { id, ...data }, update: data });
    }
    for (const { id, ...data } of posts) {
      await tx.post.upsert({ where: { id }, create: { id, ...data }, update: data });
    }
  });

  console.log(`Seeded ${users.length} users and ${posts.length} posts.`);
}

seed()
  .finally(() => prisma.$disconnect())
  .catch((error: unknown) => {
    console.error("Database seed failed:", error);
    process.exitCode = 1;
  });
