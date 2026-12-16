import type { Listing, ListingFilters, SearchResult } from '../../domain/types';

/**
 * Onde os anúncios ficam guardados. Hoje: localStorage do navegador
 * (site estático, sem backend). Depois: trocar por um ApiListingRepository.
 */
export interface ListingRepository {
  /** Itens filtrados e ordenados + contagem por opção de filtro. */
  search(filters: ListingFilters): Promise<SearchResult>;
  get(id: string): Promise<Listing | undefined>;
  save(listing: Listing): Promise<void>;
  remove(id: string): Promise<void>;
}
