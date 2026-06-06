CREATE TABLE "users" (
    "id" uuid PRIMARY KEY NOT NULL,
    "name" varchar(255) NOT NULL,
    "username" varchar(255) NOT NULL,
    "step" varchar(255) NOT NULL,
    "id_telegram" varchar(255) NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL,

    CONSTRAINT "users_id_telegram_unique"
        UNIQUE("id_telegram")
);

--> statement-breakpoint

CREATE TABLE "alerts" (
    "id" uuid PRIMARY KEY NOT NULL,
    "id_telegram" varchar(255) NOT NULL,
    "skin_name" varchar(255) NOT NULL,
    "image_url" varchar(500),
    "steam_market_url" varchar(500),
    "decrease_threshold" varchar(10)DEFAULT '' NOT NULL,
    "increase_threshold" varchar(10)DEFAULT '' NOT NULL,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
);

--> statement-breakpoint

CREATE UNIQUE INDEX
"alerts_user_skin_unique"
ON "alerts"
(
    "id_telegram",
    "skin_name"
);

--> statement-breakpoint

CREATE TABLE "price_history" (
    "id" uuid PRIMARY KEY NOT NULL,
    "id_telegram" varchar(255) NOT NULL,
    "current_price" numeric(10,2),
    "current_price_formatted"varchar(255)DEFAULT 'R$00,00' NOT NULL,
    "skin_name"varchar(255)DEFAULT ''NOT NULL,
    "created_at"timestampDEFAULT now()NOT NULL,
    "updated_at"timestampDEFAULT now()NOT NULL
);