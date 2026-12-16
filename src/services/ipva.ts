import { IPVA_NATIONAL_YEARS, IPVA_STATE_YEARS } from '../data/ipvaRules';

export interface IpvaStatus {
  exempt: boolean;
  /** anos de fabricação no ano de referência */
  ageYears: number;
  /** a partir de quantos anos o estado isenta */
  thresholdYears: number;
  /** de onde vem a regra que se aplica */
  basis: 'constitucional' | 'estadual';
  /** ano em que o carro passa (ou passou) a ser isento */
  exemptFromYear: number;
  state: string;
}

/**
 * Calcula se o carro está isento de IPVA pela idade.
 * Conta pelo ANO DE FABRICAÇÃO (não o ano-modelo), como fazem as Sefaz.
 * Não considera isenções por outros motivos (PCD, elétrico, táxi…).
 */
export function ipvaStatus(manufactureYear: number, state: string, refYear = new Date().getFullYear()): IpvaStatus {
  const thresholdYears = Math.min(IPVA_STATE_YEARS[state.toUpperCase()] ?? IPVA_NATIONAL_YEARS, IPVA_NATIONAL_YEARS);
  const ageYears = refYear - manufactureYear;
  return {
    exempt: ageYears >= thresholdYears,
    ageYears,
    thresholdYears,
    basis: thresholdYears < IPVA_NATIONAL_YEARS ? 'estadual' : 'constitucional',
    exemptFromYear: manufactureYear + thresholdYears,
    state: state.toUpperCase(),
  };
}
