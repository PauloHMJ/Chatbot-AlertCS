import {
    pgTable,
    uuid,
    varchar,
    timestamp,
    uniqueIndex
} from "drizzle-orm/pg-core";

import { uuidv7 } from "uuidv7";

export const alerts = pgTable(
    "alerts",
    {
        id: uuid("id")
            .primaryKey()
            .$defaultFn(() => uuidv7()),

        idTelegram: varchar(
            "id_telegram",
            { length: 255 }
        ).notNull(),

        skinName: varchar(
            "skin_name",
            { length: 255 }
        ).notNull(),

        imageUrl: varchar(
            "image_url",
            { length: 500 }
        ),

        steamMarketUrl: varchar(
            "steam_market_url",
            { length: 500 }
        ),

        decreaseThreshold: varchar(
            "decrease_threshold",
            { length: 10 }
        )
            .notNull()
            .default(""),

        increaseThreshold: varchar(
            "increase_threshold",
            { length: 10 }
        )
            .notNull()
            .default(""),

        createdAt: timestamp("created_at")
            .notNull()
            .defaultNow(),

        updatedAt: timestamp("updated_at")
            .notNull()
            .defaultNow()
            .$onUpdate(() => new Date()),
    },

    (table) => ({
        userSkinUnique: uniqueIndex(
            "alerts_user_skin_unique"
        ).on(
            table.idTelegram,
            table.skinName
        )
    })
);

export type Alert = typeof alerts.$inferSelect;
export type NewAlert = typeof alerts.$inferInsert;