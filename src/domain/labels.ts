import type { BodyType, Fuel, Seal, SortKey, TechSpec, Transmission, TransmissionKind } from './types';

export const TRANSMISSION_LABEL: Record<Transmission, string> = {
  manual: 'Manual',
  automatico: 'Automático',
  automatizado: 'Automatizado',
  cvt: 'CVT',
};

export const FUEL_LABEL: Record<Fuel, string> = {
  flex: 'Flex',
  gasolina: 'Gasolina',
  etanol: 'Etanol',
  diesel: 'Diesel',
  hibrido: 'Híbrido',
  eletrico: 'Elétrico',
};

export const BODY_LABEL: Record<BodyType, string> = {
  hatch: 'Hatch',
  sedan: 'Sedã',
  suv: 'SUV',
  picape: 'Picape',
  minivan: 'Minivan',
  coupe: 'Cupê',
};

export const SPEC_FIELD_LABEL: Record<keyof TechSpec, string> = {
  engine: 'Motor',
  displacementCc: 'Cilindrada',
  powerCv: 'Potência',
  torqueKgfm: 'Torque',
  transmission: 'Câmbio',
  gears: 'Marchas',
  fuel: 'Combustível',
  doors: 'Portas',
  bodyType: 'Carroceria',
};

/** Automatizado e CVT não têm pedal de embreagem: pra foto, contam como automático. */
export function transmissionKind(t: Transmission): TransmissionKind {
  return t === 'manual' ? 'manual' : 'automatico';
}

export function formatSpecValue(field: keyof TechSpec, spec: Partial<TechSpec>): string {
  const v = spec[field];
  if (v === undefined || v === '') return '—';
  switch (field) {
    case 'displacementCc':
      return `${v} cm³`;
    case 'powerCv':
      return `${v} cv`;
    case 'torqueKgfm':
      return `${String(v).replace('.', ',')} kgfm`;
    case 'transmission':
      return TRANSMISSION_LABEL[v as Transmission];
    case 'fuel':
      return FUEL_LABEL[v as Fuel];
    case 'bodyType':
      return BODY_LABEL[v as BodyType];
    default:
      return String(v);
  }
}

export const IMAGE_DISCLAIMER = 'Câmbio não pode ser validado por imagem.';

export const SEAL_LABEL: Record<Seal, { title: string; hint: string }> = {
  ficha_conferida: { title: 'Ficha conferida', hint: 'Igual à ficha técnica de fábrica.' },
  cambio_foto: { title: 'Câmbio confirmado por foto', hint: 'As fotos mostram o câmbio declarado.' },
};

export const SORT_LABEL: Record<SortKey, string> = {
  recentes: 'Mais recentes',
  menor_preco: 'Menor preço',
  maior_preco: 'Maior preço',
  menor_km: 'Menor km',
  mais_novo: 'Ano mais novo',
  mais_antigo: 'Ano mais antigo',
};
