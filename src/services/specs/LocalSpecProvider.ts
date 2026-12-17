import catalog from '../../data/catalog.sample.json';
import { DETAILS } from '../../data/details.sample';
import type { CatalogVersion } from '../../domain/types';
import type { SpecProvider } from './SpecProvider';

const uniqSorted = (xs: string[]) => [...new Set(xs)].sort((a, b) => a.localeCompare(b, 'pt-BR'));

export class LocalSpecProvider implements SpecProvider {
  private readonly versions = catalog.versions as CatalogVersion[];

  async listBrands() {
    return uniqSorted(this.versions.map((v) => v.brand));
  }

  async listModels(brand: string) {
    return uniqSorted(this.versions.filter((v) => v.brand === brand).map((v) => v.model));
  }

  async listVersions(brand: string, model: string, modelYear?: number) {
    return this.versions.filter(
      (v) =>
        v.brand === brand &&
        v.model === model &&
        (modelYear === undefined || (modelYear >= v.yearFrom && modelYear <= v.yearTo)),
    );
  }

  async listAllModels() {
    const seen = new Map<string, { brand: string; model: string }>();
    for (const v of this.versions) seen.set(`${v.brand}|${v.model}`, { brand: v.brand, model: v.model });
    return [...seen.values()];
  }

  async getDetails(id: string) {
    return DETAILS[id];
  }

  async getVersion(id: string) {
    return this.versions.find((v) => v.id === id);
  }
}
