import { IMAGE_DISCLAIMER, transmissionKind } from '../../domain/labels';
import type { PhotoAnalysis, Transmission, TransmissionCheck } from '../../domain/types';

/**
 * Junta o que o anunciante declarou, o que o catálogo diz e o que a foto mostrou.
 * Se a foto não for conclusiva, o anúncio recebe o disclaimer.
 */
export function buildTransmissionCheck(
  declared: Transmission,
  photo: PhotoAnalysis,
  catalog?: Transmission,
): TransmissionCheck {
  if (photo.verdict === 'inconclusivo') {
    return { status: 'nao_validavel', declared, catalog, photo, disclaimer: IMAGE_DISCLAIMER };
  }
  const ok = photo.verdict === transmissionKind(declared);
  return { status: ok ? 'confirmado_por_imagem' : 'divergente_imagem', declared, catalog, photo };
}
