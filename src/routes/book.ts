import { Hono } from "hono";
import { db } from "../db/db";
import z from "zod";
import { sValidator } from "@hono/standard-validator";
import { BookTable } from "../db/schema";
import { apiKeyAuth, ApiKeyEnv } from "../middleware/auth";
import { and, eq } from "drizzle-orm";

const app = new Hono();
const protectedApp = new Hono<ApiKeyEnv>();
protectedApp.use(apiKeyAuth);

const createBookSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  publishDate: z.coerce.date().optional(),
  pageCount: z.number().int().positive().optional(),
  authorId: z.uuid(),
});
// if it is optional for creation it is nullable for updating.
// if it is required for creation it is optional for updating.
const updateBookSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().nullable().optional(),
  publishDate: z.coerce.date().nullable().optional(),
  pageCount: z.number().int().positive().nullable().optional(),
  authorId: z.uuid().optional(),
});

app.get("/", async (c) => {
  /**
   * List all books, include the author
   */
  const books = await db.query.BookTable.findMany({
    with: { author: true },
  });

  return c.json(books, 200);
});

app.get("/:id", async (c) => {
  /**
   * Get a speicific book
   */
  const id = c.req.param("id");
  const book = await db.query.BookTable.findMany({
    with: { author: true },
    where: { id },
  });

  if (book == null) {
    return c.json({ error: "Book not found" }, 404);
  }

  return c.json(book, 200);
});

protectedApp.post("/", sValidator("json", createBookSchema), async (c) => {
  const { id: userId } = c.get("apiKeyUser");
  const data = c.req.valid("json");

  const author = await db.query.AuthorTable.findFirst({
    where: { id: data.authorId },
  });
  if (author == null) {
    return c.json({ error: "Author not found" }, 400);
  }

  const [book] = await db
    .insert(BookTable)
    .values({ ...data, addedBy: userId })
    .returning();

  return c.json(book, 201);
});

protectedApp.put("/:id", sValidator("json", updateBookSchema), async (c) => {
  const { id: userId, role } = c.get("apiKeyUser");
  const id = c.req.param("id");
  const data = c.req.valid("json");

  if (data.authorId != null) {
    const author = await db.query.AuthorTable.findFirst({
      where: { id: data.authorId },
    });
    if (author == null) {
      return c.json({ error: "Author not found" }, 400);
    }
  }

  // if it is an admin, they can update anything, else they may only update whats theirs
  const whereClause =
    role === "admin"
      ? eq(BookTable.id, id)
      : and(eq(BookTable.id, id), eq(BookTable.addedBy, userId));

  const [book] = await db
    .update(BookTable)
    .set({ ...data, addedBy: userId })
    .where(whereClause)
    .returning();

  if (book == null) {
    return c.json({ error: "Book not found" }, 404);
  }

  return c.json(book);
});

protectedApp.delete("/:id", async (c) => {
  const { id: userId, role } = c.get("apiKeyUser");
  const id = c.req.param("id");

  // if it is an admin, they can delete anything, else they may only update whats theirs
  const whereClause =
    role === "admin"
      ? eq(BookTable.id, id)
      : and(eq(BookTable.id, id), eq(BookTable.addedBy, userId));

  await db.delete(BookTable).where(whereClause);

  return c.body(null, 204);
});

app.route("/", protectedApp);

export default app;
