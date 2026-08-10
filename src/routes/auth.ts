import { sValidator } from "@hono/standard-validator";
import { Hono } from "hono";
import z, { email } from "zod";
import { db } from "../db/db";
import { UserTable, userRoleEnum } from "../db/schema";
import { hashPassword, verifyPassword } from "../lib/crypto";
import { sign } from "hono/jwt";
import { env } from "../data/env";

const JWT_EPIRATION_SECS = 5 * 60; // 5 minutes

const app = new Hono();

const registerSchema = z.object({
  email: z.email().min(1),
  password: z.string().min(6),
});

const loginSchema = z.object({
  email: z.email().min(1),
  password: z.string(),
});

app.post("/register", sValidator("json", registerSchema), async (c) => {
  const { email, password } = c.req.valid("json");
  const existing = await db.query.UserTable.findFirst({ where: { email } });

  if (existing != null) {
    return c.json({ error: "Email already in use" }, 409);
  }

  const passwordHash = await hashPassword(password);

  const [user] = await db
    .insert(UserTable)
    .values({ email, passwordHash })
    .returning({ id: UserTable.id, email: UserTable.email });

  return c.json(user, 201);
});

app.post("/login", sValidator("json", registerSchema), async (c) => {
  const { email, password } = c.req.valid("json");
  const user = await db.query.UserTable.findFirst({ where: { email } });

  if (user == null) {
    return c.json({ error: "Invalid email or password" }, 401);
  }

  const valid = await verifyPassword(password, user.passwordHash);

  if (!valid) {
    return c.json({ error: "Invalid email or password" }, 401);
  }

  const now = Math.floor(Date.now() / 1000);

  const token = await sign(
    {
      exp: now + JWT_EPIRATION_SECS,
      sub: user.id,
      email: user.email,
    },
    env.JWT_SECRET,
    "HS256",
  );

  return c.json(token, 201);
});

export default app;
