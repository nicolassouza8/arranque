/**
 * Isenção de IPVA por idade do veículo (tempo de fabricação).
 *
 * - Regra nacional: Emenda Constitucional 137/2025 (art. 155 da CF) — veículos terrestres de
 *   passageiros, caminhonetes e mistos com 20 anos ou mais de fabricação são imunes.
 *   Excetuados micro-ônibus, ônibus, reboques e semirreboques.
 *   https://www.planalto.gov.br/ccivil_03/constituicao/emendas/emc/emc137.htm
 * - Estados podem isentar ANTES dos 20 anos. Tabela abaixo levantada em dez/2026 a partir de
 *   reportagem da CNN Brasil (IPVA 2026). Leis estaduais mudam: revisar todo ano com a Sefaz.
 *   https://www.cnnbrasil.com.br/auto/confira-quais-carros-estao-isentos-de-pagar-ipva-em-2026/
 *
 * Valor = anos de fabricação a partir dos quais o estado isenta.
 * Estados com 20 apenas seguem a regra constitucional.
 */
export const IPVA_NATIONAL_YEARS = 20;

export const IPVA_STATE_YEARS: Record<string, number> = {
  AC: 20, AL: 20, AP: 10, AM: 15, BA: 15, CE: 15, DF: 15, ES: 15, GO: 15,
  MA: 15, MT: 18, MS: 20, MG: 20, PA: 15, PB: 15, PR: 20, PE: 20, PI: 15,
  RJ: 15, RN: 10, RS: 20, RO: 15, RR: 10, SC: 20, SP: 20, SE: 15, TO: 20,
};

export const IPVA_RULES_UPDATED = 'dez/2026';
