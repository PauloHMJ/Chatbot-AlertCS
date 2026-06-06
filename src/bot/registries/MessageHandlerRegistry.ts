import { Bot, Context } from "grammy";

import {
  IMessage,
  IUserRepository
} from "../../interfaces";

export class MessageHandlerRegistry {
  constructor(
    private readonly bot: Bot,
    private readonly handlers: IMessage[],
    private readonly userRepository: IUserRepository
  ) {}

  public async registerAll(): Promise<void> {
    console.log(
      "[Registry] Handlers registrados:",
      this.handlers.map((h) => ({
        step: h.step,
        handler: h.constructor.name,
      }))
    );

    this.bot.hears(
      /^(?!\/).+/,
      async (context: Context) => {
        console.log("\n==============================");
        console.log("[BOT] Nova mensagem recebida");

        const text =
          context.message?.text || "";

        console.log("[BOT] Texto:", text);

        // IGNORA COMANDOS
        if (text.startsWith("/")) {
          console.log(
            "[BOT] Comando detectado, ignorando fluxo."
          );

          return;
        }

        const idTelegram =
          context.from?.id.toString() || "";

        console.log(
          "[BOT] Usuário:",
          idTelegram
        );

        console.log(
          "[BOT] Procurando usuário no banco..."
        );

        const user =
          await this.userRepository.getUserByTelegramId(
            idTelegram
          );

        console.log(
          "[BOT] Usuário encontrado:",
          user
        );

        const step =
          !user?.step || isNaN(Number(user.step))
          ? 1
          : Number(user.step);

        console.log(
          "[BOT] Step atual:",
          step
        );

        const handler =
          this.handlers.find(
            (h) => h.step === step
          );

        if (!handler) {
          console.log(
            "[BOT] Nenhum handler encontrado!"
          );

          await context.reply(
            "Nenhum fluxo encontrado para sua etapa atual."
          );

          return;
        }

        console.log(
          "[BOT] Handler encontrado:",
          handler.constructor.name
        );

        console.log(
          "[BOT] Executando handler..."
        );

        await handler.execute(context);

        console.log(
          "[BOT] Handler executado com sucesso"
        );

        console.log("==============================\n");
      }
    );
  }
}