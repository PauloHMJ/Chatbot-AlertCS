import { pgTable, uuid, varchar, timestamp, decimal } from "drizzle-orm/pg-core";
import { uuidv7 } from "uuidv7";


export const priceHistory = pgTable('price_history', {
    id: uuid('id').primaryKey().$defaultFn(() => uuidv7()),
    idTelegram: varchar('id_telegram', { length: 255 }).notNull(),
    price: decimal('current_price', { precision: 10, scale: 2 }),
    priceFormatted: varchar('current_price_formatted', { length: 255 }).notNull().default('R$00,00'),
    skinName: varchar('skin_name', { length: 255 }).notNull().default(''),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow().$onUpdate(() => new Date()),
})

export type PriceHistory = typeof priceHistory.$inferSelect;
export type NewPriceHistory = typeof priceHistory.$inferInsert;
