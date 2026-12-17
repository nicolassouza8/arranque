import type { Facets, Listing, ListingFilters, ModelKey, Range, Seal, SortKey } from '../../domain/types';

/**
 * Lógica de filtro/ordenação/contagem, pura e sem React.
 * Hoje roda no navegador; num backend vira a query do banco com a mesma semântica.
 */

export const modelKey = (brand: string, model: string): ModelKey => `${brand}|${model}`;
export const splitModelKey = (k: ModelKey) => {
  const [brand, model] = k.split('|');
  return { brand, model };
};

export function normalize(s: string) {
  return s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
}

const inRange = (v: number | undefined, r?: Range) =>
  !r || (v !== undefined && (r.min === undefined || v >= r.min) && (r.max === undefined || v <= r.max));

const has = <T,>(list: T[] | undefined, v: T | undefined) => !list?.length || (v !== undefined && list.includes(v));

export function sealsOf(l: Listing): Seal[] {
  const s: Seal[] = [];
  if (l.specCheck.status === 'conferida') s.push('ficha_conferida');
  if (l.transmissionCheck.status === 'confirmado_por_imagem') s.push('cambio_foto');
  return s;
}

/** Grupos de filtro; usado pra calcular contagens ignorando o próprio grupo (como nos grandes classificados). */
type Group = 'text' | 'state' | 'brands' | 'models' | 'exclude' | 'year' | 'price' | 'km' | 'power' | 'engine' | 'transmissions' | 'fuels' | 'bodies' | 'seals';

function passes(l: Listing, f: ListingFilters, skip?: Group): boolean {
  const mk = modelKey(l.brand, l.model);
  const checks: Record<Group, () => boolean> = {
    text: () => {
      if (!f.text) return true;
      const hay = normalize(`${l.brand} ${l.model} ${l.version} ${l.city} ${l.state}`);
      return normalize(f.text).split(/\s+/).filter(Boolean).every((w) => hay.includes(w));
    },
    state: () => !f.state || l.state === f.state,
    // Marca e modelo funcionam como no Webmotors: escolher um modelo já restringe à marca dele.
    brands: () => {
      const selected = new Set([...(f.brands ?? []), ...(f.models ?? []).map((k) => splitModelKey(k).brand)]);
      return !selected.size || selected.has(l.brand);
    },
    models: () => {
      if (!f.models?.length) return true;
      const brandsWithModel = new Set(f.models.map((k) => splitModelKey(k).brand));
      // se a marca do carro tem algum modelo escolhido, o modelo precisa estar na lista;
      // se não tem (marca escolhida "inteira"), passa
      return !brandsWithModel.has(l.brand) || f.models.includes(mk);
    },
    exclude: () => !f.excludeBrands?.includes(l.brand) && !f.excludeModels?.includes(mk),
    year: () => inRange(l.modelYear, f.year),
    price: () => inRange(l.priceBrl, f.price),
    km: () => inRange(l.mileageKm, f.km),
    power: () => inRange(l.spec.powerCv, f.power),
    engine: () => inRange(l.spec.displacementCc === undefined ? undefined : Math.round(l.spec.displacementCc / 100) / 10, f.engine),
    transmissions: () => has(f.transmissions, l.spec.transmission),
    fuels: () => has(f.fuels, l.spec.fuel),
    bodies: () => has(f.bodies, l.spec.bodyType),
    seals: () => !f.seals?.length || f.seals.every((s) => sealsOf(l).includes(s)),
  };
  return (Object.keys(checks) as Group[]).every((g) => g === skip || checks[g]());
}

export const matchesFilters = (l: Listing, f: ListingFilters) => passes(l, f);

const SORTERS: Record<SortKey, (a: Listing, b: Listing) => number> = {
  recentes: (a, b) => b.createdAt.localeCompare(a.createdAt),
  menor_preco: (a, b) => a.priceBrl - b.priceBrl,
  maior_preco: (a, b) => b.priceBrl - a.priceBrl,
  menor_km: (a, b) => a.mileageKm - b.mileageKm,
  mais_novo: (a, b) => b.modelYear - a.modelYear || a.mileageKm - b.mileageKm,
  mais_antigo: (a, b) => a.modelYear - b.modelYear || a.mileageKm - b.mileageKm,
};

function count<K extends string>(items: Listing[], key: (l: Listing) => K | K[] | undefined): Partial<Record<K, number>> {
  const out: Partial<Record<K, number>> = {};
  for (const l of items) for (const k of [key(l)].flat() as (K | undefined)[]) if (k !== undefined) out[k] = (out[k] ?? 0) + 1;
  return out;
}

/** Contagem de cada opção considerando todos os OUTROS filtros ativos. */
export function computeFacets(all: Listing[], f: ListingFilters): Facets {
  const without = (g: Group) => all.filter((l) => passes(l, f, g));
  // marcas/modelos: ignorar seleção e exclusões, pra lista não "sumir" ao escolher/ocultar uma
  const forBrandModel = all.filter((l) => passes(l, { ...f, brands: [], models: [], excludeBrands: [], excludeModels: [] }));
  return {
    brands: count(forBrandModel, (l) => l.brand) as Record<string, number>,
    models: count(forBrandModel, (l) => modelKey(l.brand, l.model)) as Record<string, number>,
    states: count(without('state'), (l) => l.state) as Record<string, number>,
    transmissions: count(without('transmissions'), (l) => l.spec.transmission),
    fuels: count(without('fuels'), (l) => l.spec.fuel),
    bodies: count(without('bodies'), (l) => l.spec.bodyType),
    seals: count(without('seals'), sealsOf),
  };
}

export function searchListings(all: Listing[], f: ListingFilters) {
  const items = all.filter((l) => passes(l, f)).sort(SORTERS[f.sort ?? 'recentes']);
  return { items, total: items.length, facets: computeFacets(all, f) };
}
