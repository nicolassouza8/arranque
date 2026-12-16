import type { PhotoAnalysis } from '../../domain/types';

/**
 * Analisa fotos de um anúncio e tenta dizer se o carro é manual ou automático
 * (alavanca em H / pedal de embreagem vs. seletor P-R-N-D).
 *
 * Implementações:
 *  - TfjsDetector: modelo de imagem rodando no navegador (ex.: exportado do Teachable Machine)
 *  - NoopDetector: sem modelo, sempre "inconclusivo" (gera o disclaimer)
 *  - futuro: ApiDetector chamando um backend com modelo de visão
 */
export interface TransmissionDetector {
  readonly name: string;
  isReady(): Promise<boolean>;
  analyze(photos: string[]): Promise<PhotoAnalysis>;
}
