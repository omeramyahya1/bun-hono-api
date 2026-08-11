import { createMiddleware } from "hono/factory";
import { createHash } from "node:crypto";
import { type UserTable, ApiKeyTable } from "../db/schema";
import { db } from "../db/db";

export type ApiKeyEnv = {
  Variables: {
    apiKeyUser: Pick<typeof UserTable.$inferSelect, "id" | "role" | "email">;
  };
};

export const apiKeyAuth = createMiddleware<ApiKeyEnv>(async (c, next) => {
  /**
   * Middle ware: used to grant access based on API key
   */
  const key = c.req.header("X-API-Key");
  console.log(`Hello ${key}`);
  if (key == null || key.trim() === "") {
    return c.json({ error: "Missing API Key" }, 401);
  }

  const keyHash = createHash("sha256").update(key).digest("hex");
  const apiKey = await db.query.ApiKeyTable.findFirst({ where: { keyHash } });

  if (apiKey == null) {
    return c.json({ error: "Invalid API Key" }, 401);
  }

  const user = await db.query.UserTable.findFirst({
    where: { id: apiKey.userId },
    columns: { id: true, role: true, email: true },
  });

  if (user == null) {
    return c.json({ error: "Invalid API Key" }, 401);
  }

  c.set("apiKeyUser", user);
  await next();
});
