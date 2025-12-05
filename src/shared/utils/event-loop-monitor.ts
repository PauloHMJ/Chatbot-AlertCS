import { performance } from 'perf_hooks';

/**
 * 🔍 EVENT LOOP MONITOR
 * 
 * === COMO FUNCIONA O EVENT LOOP DO NODE.JS ===
 * 
 * O Node.js é single-threaded, mas usa Event Loop para ser assíncrono:
 * 
 * FASES DO EVENT LOOP:
 * ┌───────────────────────────┐
 * │  1. Timers                │  setTimeout, setInterval
 * │  2. Pending Callbacks     │  I/O callbacks
 * │  3. Idle, Prepare         │  Uso interno
 * │  4. Poll                  │  Busca novos I/O events
 * │  5. Check                 │  setImmediate
 * │  6. Close Callbacks       │  socket.on('close')
 * └───────────────────────────┘
 * 
 * COMO FUNCIONA:
 * - Cada fase processa callbacks específicos
 * - Poll phase espera por novos eventos
 * - Se Event Loop demora, aplicação "trava"
 * 
 * ESTE MONITOR:
 * - Verifica se Event Loop está atrasado
 * - Mede delays acima do esperado
 * - Útil para identificar código bloqueante
 */

interface EventLoopStats {
  avgDelay: number;
  maxDelay: number;
  delayCount: number;
  isHealthy: boolean;
}

export class EventLoopMonitor {
  private lastCheck: number = performance.now();
  private delays: number[] = [];
  private readonly THRESHOLD_MS = 50; // Delay aceitável
  private intervalId?: NodeJS.Timeout;

  /**
   * Inicia o monitoramento
   * Verifica a cada 100ms se houve atraso
   */
  start(): void {
    console.log('🔍 Event Loop Monitor iniciado');

    this.intervalId = setInterval(() => {
      const now = performance.now();
      const expectedInterval = 100;
      const actualInterval = now - this.lastCheck;
      const delay = actualInterval - expectedInterval;

      // Se demorou mais que o esperado
      if (delay > this.THRESHOLD_MS) {
        console.warn(
          `⚠️ Event Loop Delay: ${delay.toFixed(2)}ms (limite: ${this.THRESHOLD_MS}ms)`
        );
        this.delays.push(delay);

        // Limita histórico a últimos 100 delays
        if (this.delays.length > 100) {
          this.delays.shift();
        }
      }

      this.lastCheck = now;
    }, 100);
  }

  /**
   * Para o monitoramento
   */
  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      console.log('🔍 Event Loop Monitor parado');
    }
  }

  /**
   * Retorna estatísticas dos delays
   */
  getStats(): EventLoopStats {
    if (this.delays.length === 0) {
      return {
        avgDelay: 0,
        maxDelay: 0,
        delayCount: 0,
        isHealthy: true,
      };
    }

    const sum = this.delays.reduce((a, b) => a + b, 0);
    const avgDelay = sum / this.delays.length;
    const maxDelay = Math.max(...this.delays);

    return {
      avgDelay: Number(avgDelay.toFixed(2)),
      maxDelay: Number(maxDelay.toFixed(2)),
      delayCount: this.delays.length,
      isHealthy: maxDelay < this.THRESHOLD_MS * 2,
    };
  }

  /**
   * 🔴 EXEMPLO DIDÁTICO: Bloqueia o Event Loop
   * NUNCA USE EM PRODUÇÃO!
   * 
   * Demonstra o que acontece quando você faz operação síncrona pesada
   */
  demonstrateBlocking(durationMs: number): void {
    console.log(`🔴 BLOQUEANDO Event Loop por ${durationMs}ms...`);
    console.log('💡 Durante este tempo, nenhum outro callback será executado!');

    const start = Date.now();

    // Loop síncrono bloqueante
    while (Date.now() - start < durationMs) {
      // CPU ocupada fazendo nada
      Math.random() * Math.random();
    }

    console.log('✅ Event Loop liberado');
    console.log('💡 Todas as requisições que chegaram durante o bloqueio');
    console.log('   só serão processadas agora!');
  }

  /**
   * ✅ EXEMPLO CORRETO: Operação assíncrona
   * Libera o Event Loop enquanto espera
   */
  async demonstrateNonBlocking(durationMs: number): Promise<void> {
    console.log(`✅ Operação assíncrona de ${durationMs}ms...`);
    console.log('💡 Event Loop fica livre para processar outras requisições');

    await new Promise(resolve => setTimeout(resolve, durationMs));

    console.log('✅ Operação assíncrona concluída');
  }
}

// Singleton
export const eventLoopMonitor = new EventLoopMonitor();
