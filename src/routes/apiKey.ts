import { sValidator } from "@hono/standard-validator";
import { Hono } from "hono";
import z from "zod";
import { db } from "../db/db";
import { jwt } from "hono/jwt";
import { env } from "../data/env";
import { generateApiKey } from "../lib/crypto";
import { ApiKeyTable } from "../db/schema";
import { and, eq } from "drizzle-orm";

type JwtEnv = {
  Variables: {
    jwtPayload: { sub: string; email: string; exp: number };
  };
};

const app = new Hono<JwtEnv>(); // for easily accessing jwt properties from the request's context

const createKeySchema = z.object({
  name: z.string().min(1).max(255),
});

app.use(jwt({ secret: env.JWT_SECRET, alg: "HS256" })); // decryptor middleware

app.get("/", async (c) => {
  const { sub: userId } = c.var.jwtPayload;

  const keys = await db.query.ApiKeyTable.findMany({
    where: { userId },
    columns: {
      id: true,
      name: true,
      keyPrefix: true,
      createdAt: true,
    },
  });

  return c.json(keys, 200);
});

app.post("/", sValidator("json", createKeySchema), async (c) => {
  /**
   * Users can only see their api key once, if they lose it, they need
   * to deleted it and make a new one.
   */
  const { sub: userId } = c.var.jwtPayload;
  const { name } = c.req.valid("json");
  const { raw, hash, prefix } = generateApiKey();

  const [apiKey] = await db
    .insert(ApiKeyTable)
    .values({
      name,
      userId,
      keyHash: hash,
      keyPrefix: prefix,
    })
    .returning({ id: ApiKeyTable.id });

  return c.json(
    {
      key: raw,
      id: apiKey.id,
    },
    201,
  );
});

app.delete("/:id", async (c) => {
  const { sub: userId } = c.var.jwtPayload;
  const id = c.req.param("id");

  await db
    .delete(ApiKeyTable)
    .where(and(eq(ApiKeyTable.id, id), eq(ApiKeyTable.userId, userId)))
    .returning({ id: ApiKeyTable.id });

  return c.body(null, 204);
});

export default app;
