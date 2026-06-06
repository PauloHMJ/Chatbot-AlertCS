import { Bot } from "grammy";

import { Command } from "../interfaces";

export class TelegramBot {
  constructor(
    private readonly bot: Bot,
    private readonly commands: Command[]
  ) {}

  public async start(): Promise<void> {

    for (const command of this.commands) {
      await command.execute();
    }

    this.bot.catch((err) => {
      console.error(
        "[BOT ERROR]",
        err.error
      );
    });

    await this.bot.start();
  }
}