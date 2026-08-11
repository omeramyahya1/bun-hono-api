import { integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { AuthorTable } from "./authors";
import { UserTable } from "./users";
import { baseColumns } from "./baseColumns";

export const BookTable = pgTable("books", {
  id: uuid().primaryKey().defaultRandom(),
  title: text().notNull(),
  description: text(),
  publishDate: timestamp({ withTimezone: true }),
  pageCount: integer(),
  authorId: uuid()
    .notNull()
    .references(() => AuthorTable.id, { onDelete: "restrict" }),
  addedBy: uuid()
    .notNull()
    .references(() => UserTable.id, { onDelete: "restrict" }),
  ...baseColumns,
});
