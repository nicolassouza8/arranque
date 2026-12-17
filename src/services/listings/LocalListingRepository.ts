import type { Listing, ListingFilters, SearchResult } from '../../domain/types';
import { searchListings } from './filters';
import type { ListingRepository } from './ListingRepository';

import { BRAND } from '../../config/brand';

const STORAGE_KEY = `${BRAND.storagePrefix}:listings:v1`;

export class LocalListingRepository implements ListingRepository {
  constructor(private readonly seed: Listing[]) {}

  private readUser(): Listing[] {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as Listing[];
      // formato antigo: só tinha declaredSpec (sempre completa)
      return raw.map((l) => (l.spec ? l : { ...l, spec: l.declaredSpec!, specSource: 'anunciante' as const }));
    } catch {
      return [];
    }
  }

  private writeUser(listings: Listing[]) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(listings));
    } catch {
      throw new Error('Sem espaço no navegador para salvar o anúncio. Tente com menos fotos.');
    }
  }

  private all(): Listing[] {
    return [...this.readUser(), ...this.seed];
  }

  async search(filters: ListingFilters): Promise<SearchResult> {
    return searchListings(this.all(), filters);
  }

  async get(id: string) {
    return this.all().find((l) => l.id === id);
  }

  async save(listing: Listing) {
    const user = this.readUser().filter((l) => l.id !== listing.id);
    this.writeUser([listing, ...user]);
  }

  async remove(id: string) {
    this.writeUser(this.readUser().filter((l) => l.id !== id));
  }
}
