import { BRAND } from '../config/brand';
import type { BodyType, Fuel, ListingFilters, Range, Seal, SortKey, Transmission } from '../domain/types';

/**
 * Filtros <-> URL. Deixa a busca compartilhável e o botão "voltar" funcionando.
 * Ex.: ?marca=Fiat,Chevrolet&sem_modelo=Renault|Kwid&preco=-90000&cambio=manual
 */

const list = (p: URLSearchParams, k: string) => (p.get(k) ? p.get(k)!.split(',').filter(Boolean) : undefined);

function range(p: URLSearchParams, k: string): Range | undefined {
  const v = p.get(k);
  if (!v) return undefined;
  const [a, b] = v.split('_');
  const r: Range = {};
  if (a) r.min = Number(a);
  if (b) r.max = Number(b);
  return r.min === undefined && r.max === undefined ? undefined : r;
}

const rangeStr = (r?: Range) =>
  r && (r.min !== undefined || r.max !== undefined) ? `${r.min ?? ''}_${r.max ?? ''}` : undefined;

export function filtersFromParams(p: URLSearchParams): ListingFilters {
  return {
    text: p.get('q') ?? undefined,
    state: p.get('uf') ?? undefined,
    brands: list(p, 'marca'),
    models: list(p, 'modelo'),
    excludeBrands: list(p, 'sem_marca'),
    excludeModels: list(p, 'sem_modelo'),
    year: range(p, 'ano'),
    price: range(p, 'preco'),
    km: range(p, 'km'),
    power: range(p, 'cv'),
    engine: range(p, 'motor'),
    transmissions: list(p, 'cambio') as Transmission[] | undefined,
    fuels: list(p, 'comb') as Fuel[] | undefined,
    bodies: list(p, 'carroceria') as BodyType[] | undefined,
    seals: list(p, 'selo') as Seal[] | undefined,
    sort: (p.get('ordem') as SortKey) ?? undefined,
  };
}

export function filtersToParams(f: ListingFilters): URLSearchParams {
  const entries: [string, string | undefined][] = [
    ['q', f.text?.trim() || undefined],
    ['uf', f.state],
    ['marca', f.brands?.join(',')],
    ['modelo', f.models?.join(',')],
    ['sem_marca', f.excludeBrands?.join(',')],
    ['sem_modelo', f.excludeModels?.join(',')],
    ['ano', rangeStr(f.year)],
    ['preco', rangeStr(f.price)],
    ['km', rangeStr(f.km)],
    ['cv', rangeStr(f.power)],
    ['motor', rangeStr(f.engine)],
    ['cambio', f.transmissions?.join(',')],
    ['comb', f.fuels?.join(',')],
    ['carroceria', f.bodies?.join(',')],
    ['selo', f.seals?.join(',')],
    ['ordem', f.sort && f.sort !== 'recentes' ? f.sort : undefined],
  ];
  const p = new URLSearchParams();
  for (const [k, v] of entries) if (v) p.set(k, v);
  return p;
}

// ---------- Exclusões salvas ("nunca me mostre Renault") ----------

const EXCLUDE_KEY = `${BRAND.storagePrefix}:exclusoes:v1`;

export interface SavedExclusions {
  excludeBrands: string[];
  excludeModels: string[];
}

export function loadExclusions(): SavedExclusions {
  try {
    const v = JSON.parse(localStorage.getItem(EXCLUDE_KEY) ?? '{}') as Partial<SavedExclusions>;
    return { excludeBrands: v.excludeBrands ?? [], excludeModels: v.excludeModels ?? [] };
  } catch {
    return { excludeBrands: [], excludeModels: [] };
  }
}

export function saveExclusions(e: SavedExclusions) {
  try {
    localStorage.setItem(EXCLUDE_KEY, JSON.stringify(e));
  } catch {
    /* navegador sem storage: segue só com a URL */
  }
}
