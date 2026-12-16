import type { PhotoAnalysis } from '../../domain/types';
import type { TransmissionDetector } from './TransmissionDetector';

/** Usado quando não há modelo configurado. Nunca chuta: sempre inconclusivo. */
export class NoopDetector implements TransmissionDetector {
  readonly name = 'nenhum';

  async isReady() {
    return true;
  }

  async analyze(): Promise<PhotoAnalysis> {
    return {
      verdict: 'inconclusivo',
      confidence: 0,
      detector: this.name,
      note: 'Nenhum modelo de visão configurado.',
    };
  }
}
