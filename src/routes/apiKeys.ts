import { sValidator } from "@hono/standard-validator";
import { Hono } from "hono";
import z, { email } from "zod";
import { db } from "../db/db";
import { UserTable, userRoleEnum } from "../db/schema";
import { hashPassword, verifyPassword } from "../lib/crypto";
import { sign, jwt } from "hono/jwt";
import { env } from "../data/env";

type JwtEnv = {
  Variables: {
    jwtPayload: { sub: string; email: string; exp: number };
  };
};

const app = new Hono<JwtEnv>(); // for easily accessing jwt properties from the request's context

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

export default app;
