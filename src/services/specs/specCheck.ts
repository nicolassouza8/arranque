import { formatSpecValue, SPEC_FIELD_LABEL } from '../../domain/labels';
import type { CatalogVersion, SpecCheckResult, SpecDivergence, TechSpec } from '../../domain/types';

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
