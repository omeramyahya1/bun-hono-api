import { pgTable, text, timestamp, uuid, varchar } from "drizzle-orm/pg-core";
import { UserTable } from "./users";

export const ApiKeyTable = pgTable("api_keys", {
  id: uuid().notNull().defaultRandom(),
  userId: uuid()
    .notNull()
    .references(() => UserTable.id, { onDelete: "cascade" }),
  name: text().notNull(),
  keyHash: text().notNull(), // one way hash
  keyPrefix: varchar({ length: 8 }).notNull(), // first 8 values of the key.
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});
