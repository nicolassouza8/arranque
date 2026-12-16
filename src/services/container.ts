import { SEED_LISTINGS } from '../data/listings.seed';
import { LocalListingRepository } from './listings/LocalListingRepository';
import { ListingService } from './listingService';
import { LocalSpecProvider } from './specs/LocalSpecProvider';
import { NoopDetector } from './transmission/NoopDetector';
import { TfjsDetector } from './transmission/TfjsDetector';
import type { TransmissionDetector } from './transmission/TransmissionDetector';
import type { PhotoAnalysis } from '../domain/types';

/**
 * Único lugar onde se escolhe QUAL implementação usar.
 * Pra plugar backend: trocar LocalListingRepository/LocalSpecProvider por versões de API aqui.
 */

/** Usa o modelo em public/models/transmission/ se existir; senão, cai no Noop (disclaimer). */
class AutoDetector implements TransmissionDetector {
  private readonly model = new TfjsDetector(`${import.meta.env.BASE_URL}models/transmission/`);
  private readonly fallback = new NoopDetector();
  get name() {
    return 'auto';
  }
  async isReady() {
    return true;
  }
  async analyze(photos: string[]): Promise<PhotoAnalysis> {
    if (photos.length && (await this.model.isReady())) return this.model.analyze(photos);
    return this.fallback.analyze();
  }
  hasModel() {
    return this.model.isReady();
  }
}

export const specProvider = new LocalSpecProvider();
export const listingRepository = new LocalListingRepository(SEED_LISTINGS);
export const transmissionDetector = new AutoDetector();
export const listingService = new ListingService(listingRepository, specProvider, transmissionDetector);
