/**
 * Interface para comandos do bot
 *
 * SOLID: Liskov Substitution Principle (LSP) - APLICADO!
 *
 * ANTES: execute(): void (mas implementações retornavam Promise)
 * PROBLEMA: Quem usava a interface não podia fazer await
 *
 * AGORA: execute(): Promise<void>
 * SOLUÇÃO: Interface e implementação tem o mesmo contrato
 *
 * LSP diz: "Se eu tenho um Command, posso substituir por qualquer
 * implementação (StartBot, HelpBot, SkipCommand) sem quebrar o código"
 */
export interface Command {
    readonly name: string;
    execute(): Promise<void>;
}
