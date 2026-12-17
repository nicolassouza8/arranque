import { formatSpecValue, SPEC_FIELD_LABEL } from '../../domain/labels';
import type { CatalogVersion, ListingSpec, SpecCheckResult, SpecDivergence, SpecSource, TechSpec, Transmission } from '../../domain/types';

/** Tolerância pra campos numéricos (fichas variam um pouco entre fontes e anos). */
const NUMERIC_TOLERANCE: Partial<Record<keyof TechSpec, number>> = {
  displacementCc: 0.01, // 1%
  powerCv: 0.03, // 3%
  torqueKgfm: 0.05, // 5%
};

const FIELDS = Object.keys(SPEC_FIELD_LABEL) as (keyof TechSpec)[];

function matches(field: keyof TechSpec, declared: TechSpec, reference: TechSpec): boolean {
  const a = declared[field];
  const b = reference[field];
  if (typeof a === 'number' && typeof b === 'number') {
    const tol = NUMERIC_TOLERANCE[field] ?? 0;
    return Math.abs(a - b) <= Math.abs(b) * tol;
  }
  return String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
}

/**
 * Compara a ficha declarada no anúncio com a ficha de referência do catálogo,
 * campo a campo. Função pura: dá pra rodar no front, numa API ou num job.
 */
export function checkSpec(
  declared: TechSpec,
  reference: CatalogVersion | undefined,
  modelYear?: number,
): SpecCheckResult {
  const checkedAt = new Date().toISOString();
  if (!reference) return { status: 'sem_referencia', divergences: [], checkedAt };

  const divergences: SpecDivergence[] = FIELDS.filter((f) => !matches(f, declared, reference.spec)).map(
    (field) => ({
      field,
      label: SPEC_FIELD_LABEL[field],
      declared: formatSpecValue(field, declared),
      reference: formatSpecValue(field, reference.spec),
    }),
  );

  if (modelYear !== undefined && (modelYear < reference.yearFrom || modelYear > reference.yearTo)) {
    divergences.push({
      field: 'engine',
      label: 'Ano-modelo',
      declared: String(modelYear),
      reference: `${reference.yearFrom}–${reference.yearTo}`,
    });
  }

  return {
    status: divergences.length ? 'divergente' : 'conferida',
    divergences,
    referenceVersionId: reference.id,
    checkedAt,
  };
}

const ALL_FIELDS = Object.keys(SPEC_FIELD_LABEL) as (keyof TechSpec)[];

/** A ficha só conta como declarada quando TODOS os campos foram preenchidos. */
export function isCompleteSpec(s: Partial<TechSpec> | undefined): s is TechSpec {
  return !!s && ALL_FIELDS.every((f) => s[f] !== undefined && s[f] !== '' && !(typeof s[f] === 'number' && Number.isNaN(s[f])));
}

/**
 * Decide qual ficha o anúncio exibe e se ganha conferência:
 *  - ficha completa do anunciante  -> compara com a de fábrica (selo "conferida" ou divergências)
 *  - sem ficha (ou incompleta)     -> exibe a base de referência da versão, sem selo
 *  - sem ficha e sem referência    -> só o câmbio informado no cadastro
 */
export function resolveListingSpec(
  declared: Partial<TechSpec> | undefined,
  reference: CatalogVersion | undefined,
  modelYear: number,
  fallbackTransmission?: Transmission,
): { spec: ListingSpec; specSource: SpecSource; specCheck: SpecCheckResult; declaredSpec?: TechSpec } {
  if (isCompleteSpec(declared)) {
    return { spec: declared, specSource: 'anunciante', specCheck: checkSpec(declared, reference, modelYear), declaredSpec: declared };
  }
  const specCheck: SpecCheckResult = {
    status: 'nao_informada',
    divergences: [],
    referenceVersionId: reference?.id,
    checkedAt: new Date().toISOString(),
  };
  if (reference) return { spec: { ...reference.spec }, specSource: 'referencia', specCheck };
  return { spec: { transmission: fallbackTransmission ?? 'manual' }, specSource: 'minima', specCheck };
}
