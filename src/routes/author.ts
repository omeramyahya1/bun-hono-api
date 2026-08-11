import { sValidator } from "@hono/standard-validator";
import { Hono } from "hono";
import z, { json, success } from "zod";
import { db } from "../db/db";
import { AuthorTable } from "../db/schema";
import { eq } from "drizzle-orm";
import { apiKeyAuth, ApiKeyEnv } from "../middleware/auth";

const app = new Hono();
const protectedApp = new Hono<ApiKeyEnv>();

protectedApp.use(apiKeyAuth); // getting the api key in its context + type safety

const createAuthorSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  birthday: z.coerce.date().optional(),
});

const updateAuthorSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  birthday: z.coerce.date().nullable().optional(), // null as an option
});

app.get("/", async (c) => {
  /**
   * List Route: that lists all the things a use has access to
   */
  const authors = await db.query.AuthorTable.findMany();
  return c.json(authors);
});

app.get("/:id", async (c) => {
  /**
   * Dynamic parameters with type safety
   */
  const id = c.req.param("id"); // type saftey gaurenteed by hono
  const author = await db.query.AuthorTable.findFirst({ where: { id } });

  if (author == null) {
    return c.json(
      {
        error: "Author not found",
      },
      404,
    );
  }

  return c.json(author);
});

protectedApp.post("/", sValidator("json", createAuthorSchema), async (c) => {
  /**
   * Create author endpoint: with Zod validation
   */
  const data = c.req.valid("json");
  // destructruing because the .returning() method returns an array of all the inserted values, one value in this case.
  const [author] = await db.insert(AuthorTable).values(data).returning();

  return c.json(author, 201);
});

protectedApp.put("/:id", sValidator("json", updateAuthorSchema), async (c) => {
  const id = c.req.param("id");
  const data = c.req.valid("json");

  const [author] = await db
    .update(AuthorTable)
    .set(data)
    .where(eq(AuthorTable.id, id))
    .returning();

  if (author == null) {
    return c.json(
      {
        error: "Author not found",
      },
      404,
    );
  }

  return c.json(author, 200);
});

protectedApp.delete("/:id", async (c) => {
  const id = c.req.param("id");

  await db.delete(AuthorTable).where(eq(AuthorTable.id, id));

  return c.body(null, 204); // deleted successfully
});

app.route("/", protectedApp); // add the new protectedApp routes to the main app before exporting

export default app;
