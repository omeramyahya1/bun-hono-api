import { Hono } from "hono";
import authorRoutes from "./routes/author.ts";
import { env } from "./data/env.ts";

const app = new Hono();

app.route("/authors", authorRoutes);

const server = Bun.serve({
  fetch: app.fetch,
  port: env.PORT,
});

export default app;
