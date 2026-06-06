import { and, eq, desc } from "drizzle-orm";

import { IDatabase } from "../interfaces/Database";

import { alerts } from "../infrastructure/database/models/Alerts";

import {
    withDatabaseErrorHandling
} from "../shared";

export class AlertRepository {

    constructor(
        private readonly database: IDatabase
    ) { }

    public async createAlert(data: {
        idTelegram: string;
        skinName: string;
        imageUrl?: string;
        steamMarketUrl?: string;
    }) {

        return withDatabaseErrorHandling(

            () =>
                this.database.db
                    .insert(alerts)
                    .values({

                        idTelegram:
                            data.idTelegram,

                        skinName:
                            data.skinName,

                        imageUrl:
                            data.imageUrl,

                        steamMarketUrl:
                            data.steamMarketUrl
                    })
                    .returning(),

            "Não foi possível criar o alerta!"
        );
    }

    public async getAlertByUserAndSkin(
        idTelegram: string,
        skinName: string
    ) {

        const result =
            await withDatabaseErrorHandling(

                () =>
                    this.database.db
                        .select()
                        .from(alerts)
                        .where(
                            and(
                                eq(
                                    alerts.idTelegram,
                                    idTelegram
                                ),
                                eq(
                                    alerts.skinName,
                                    skinName
                                )
                            )
                        )
                        .limit(1),

                "Não foi possível buscar o alerta!"
            );

        return result[0] || null;
    }

    public async getAlertsByTelegramId(
        idTelegram: string
    ) {

        return withDatabaseErrorHandling(

            () =>
                this.database.db
                    .select()
                    .from(alerts)
                    .where(
                        eq(
                            alerts.idTelegram,
                            idTelegram
                        )
                    )
                    .orderBy(
                        desc(alerts.createdAt)
                    ),

            "Não foi possível buscar os alertas!"
        );
    }

    public async updateAlertThreshold(
        idTelegram: string,
        skinName: string,
        field: "decreaseThreshold" | "increaseThreshold",
        value: string
    ): Promise<void> {

        await withDatabaseErrorHandling(

            () =>
                this.database.db
                    .update(alerts)
                    .set({
                        [field]: value
                    })
                    .where(
                        and(
                            eq(
                                alerts.idTelegram,
                                idTelegram
                            ),
                            eq(
                                alerts.skinName,
                                skinName
                            )
                        )
                    ),

            "Não foi possível atualizar o alerta!"
        );
    }

    public async getAllAlerts() {

        return withDatabaseErrorHandling(

            () =>
                this.database.db
                    .select()
                    .from(alerts)
                    .orderBy(
                        desc(alerts.createdAt)
                    ),

            "Não foi possível buscar os alertas!"
        );
    }
}