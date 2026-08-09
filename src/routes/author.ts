import { sValidator } from "@hono/standard-validator";
import { Hono } from "hono";
import z, { json, success } from "zod";

const app = new Hono();

interface Author {
  id: String;
  first_name: String;
  last_name: String;
  birthday?: Date | null;
}

const createAuthorSchema = z.object({
  first_name: z.string().min(1),
  last_name: z.string().min(1),
  birthday: z.coerce.date().optional(),
});

const updateAuthorSchema = z.object({
  first_name: z.string().min(1).optional(),
  last_name: z.string().min(1).optional(),
  birthday: z.coerce.date().nullable().optional(), // null as an option
});

const authors: Author[] = [
  {
    id: "1",
    first_name: "Evan",
    last_name: "Sawayn",
  },
  {
    id: "2",
    first_name: "Brandi",
    last_name: "O'Hara",
  },
  {
    id: "3",
    first_name: "Jessica",
    last_name: "Orn",
  },
  {
    id: "4",
    first_name: "Bernadette",
    last_name: "Wyman",
  },
  {
    id: "5",
    first_name: "Leo",
    last_name: "Lubowitz-Kassulke",
  },
  {
    id: "6",
    first_name: "Belinda",
    last_name: "Raynor",
  },
  {
    id: "7",
    first_name: "Jackie",
    last_name: "Jacobs",
  },
  {
    id: "8",
    first_name: "Jose",
    last_name: "Hintz",
  },
  {
    id: "9",
    first_name: "Wanda",
    last_name: "Hudson",
  },
  {
    id: "10",
    first_name: "Colleen",
    last_name: "Nader",
  },
];

app.get("/", (c) => {
  /**
   * List Route: that lists all the things a use has access to
   */
  return c.json(authors);
});

app.get("/:id", (c) => {
  /**
   * Dynamic parameters with type safety
   */
  const id = c.req.param("id"); // type saftey gaurenteed by hono
  const author = authors.find((a) => a.id == id);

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

app.post("/", sValidator("json", createAuthorSchema), (c) => {
  /**
   * Create author endpoint: with Zod validation
   */
  const data = c.req.valid("json");
  const author = { id: `${authors.length + 1}`, ...data };

  authors.push(author);

  return c.json(author, 201);
});

app.put("/:id", sValidator("json", updateAuthorSchema), (c) => {
  const id = c.req.param("id");
  const data = c.req.valid("json");

  const author = authors.find((a) => a.id == id);

  if (author == null) {
    return c.json(
      {
        error: "Author not found",
      },
      404,
    );
  }

  if (data.first_name !== undefined) {
    author.first_name = data.first_name;
  }
  if (data.last_name !== undefined) {
    author.last_name = data.last_name;
  }
  if (data.birthday !== undefined) {
    author.birthday = data.birthday;
  }

  return c.json(author, 200);
});

app.delete("/:id", (c) => {
  const id = c.req.param("id");
  const index = authors.findIndex((a) => a.id == id);

  if (index === -1) {
    return c.json({ error: "Author not found" }, 404);
  }

  authors.splice(index, 1);

  return c.body(null, 204); // deleted successfully
});

export default app;
