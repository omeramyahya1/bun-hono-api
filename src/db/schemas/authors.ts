import { pgTable, text, uuid, timestamp } from "drizzle-orm/pg-core";

export const AuthorTable = pgTable("authors", {
  id: uuid().primaryKey().defaultRandom(),
  firstName: text().notNull(),
  lastName: text().notNull(),
  birthday: timestamp({ withTimezone: true }),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});
