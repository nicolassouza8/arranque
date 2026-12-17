import type { VehicleDetails } from '../../data/details.sample';
import type { CatalogVersion } from '../../domain/types';

/**
 * Fonte de fichas técnicas. Hoje é um JSON local; amanhã pode ser uma API
 * própria, um banco ou um fornecedor de dados. As telas só conhecem esta interface.
 */
export interface SpecProvider {
  listBrands(): Promise<string[]>;
  listModels(brand: string): Promise<string[]>;
  listVersions(brand: string, model: string, modelYear?: number): Promise<CatalogVersion[]>;
  getVersion(id: string): Promise<CatalogVersion | undefined>;
  /** Todos os pares marca/modelo conhecidos (usado no autocompletar de "ocultar"). */
  listAllModels(): Promise<{ brand: string; model: string }[]>;
  /** ficha completa (dimensões, desempenho, chassi…) da versão, se houver */
  getDetails(id: string): Promise<VehicleDetails | undefined>;
}
