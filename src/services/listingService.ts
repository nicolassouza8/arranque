import type { Listing, NewListingInput, PhotoAnalysis } from '../domain/types';
import type { ListingRepository } from './listings/ListingRepository';
import type { SpecProvider } from './specs/SpecProvider';
import { resolveListingSpec } from './specs/specCheck';
import type { TransmissionDetector } from './transmission/TransmissionDetector';
import { buildTransmissionCheck } from './transmission/transmissionCheck';

/**
 * Regras de negócio da publicação de anúncio. Num backend futuro,
 * esta classe vai pro servidor quase sem mudança.
 */
export class ListingService {
  constructor(
    private readonly repo: ListingRepository,
    private readonly specs: SpecProvider,
    private readonly detector: TransmissionDetector,
  ) {}

  analyzePhotos(photos: string[]): Promise<PhotoAnalysis> {
    return this.detector.analyze(photos);
  }

  async publish(input: NewListingInput, photoAnalysis?: PhotoAnalysis): Promise<Listing> {
    const reference = input.versionId ? await this.specs.getVersion(input.versionId) : undefined;
    const photo = photoAnalysis ?? (await this.detector.analyze(input.photos));

    const { transmission, declaredSpec: rawDeclared, ...rest } = input;
    const resolved = resolveListingSpec(rawDeclared, reference, input.modelYear, transmission);

    const listing: Listing = {
      ...rest,
      ...resolved,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      transmissionCheck: buildTransmissionCheck(resolved.spec.transmission, photo, reference?.spec.transmission),
    };
    await this.repo.save(listing);
    return listing;
  }
}
