import { pgTable, pgEnum, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { baseColumns } from "./baseColumns";

export const userRoleEnum = pgEnum("user_role", ["user", "admin"]);

export const UserTable = pgTable("users", {
  id: uuid().primaryKey().defaultRandom(),
  email: text().notNull().unique(),
  passwordHash: text().notNull(),
  role: userRoleEnum().notNull().default("user"),
  ...baseColumns,
});
