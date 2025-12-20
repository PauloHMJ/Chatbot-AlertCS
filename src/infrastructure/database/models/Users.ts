import { pgTable, uuid, varchar, timestamp } from "drizzle-orm/pg-core";
import { uuidv7 } from "uuidv7";


export const users = pgTable('users', {
    id: uuid('id').primaryKey().$defaultFn(() => uuidv7()),
    first_name: varchar('name', { length: 255}).notNull(),
    username: varchar('username', { length: 255 }).notNull(),
    step: varchar('step', { length: 255 }).notNull(),
    idTelegram: varchar('id_telegram', { length: 255 }).notNull().unique(),
    skin: varchar('skin', { length: 255 }).notNull().default(''),
    decreaseThreshold: varchar('decrease_threshold', { length: 10 }).notNull().default(''),
    increaseThreshold: varchar('increase_threshold', { length: 10 }).notNull().default(''),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow().$onUpdate(() => new Date()),
})

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
