import { timestamp } from "drizzle-orm/pg-core";

export const baseColumns = {
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
};
