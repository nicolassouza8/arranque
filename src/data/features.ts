/**
 * Dicionário de itens de série. O catálogo guarda só os ids por versão;
 * rótulo e categoria vêm daqui. Os mesmos ids servem para um futuro filtro "Itens de série".
 */

export type FeatureCategory = 'seguranca' | 'conforto' | 'tecnologia' | 'outros';

export const FEATURE_CATEGORY_LABEL: Record<FeatureCategory, string> = {
  seguranca: 'Segurança',
  conforto: 'Conforto e conveniência',
  tecnologia: 'Tecnologia e conectividade',
  outros: 'Outros',
};

export const FEATURES: Record<string, { label: string; category: FeatureCategory }> = {
  // segurança
  airbag_duplo: { label: 'Airbags frontais', category: 'seguranca' },
  airbags_laterais: { label: 'Airbags laterais', category: 'seguranca' },
  airbags_cortina: { label: 'Airbags de cortina', category: 'seguranca' },
  abs: { label: 'Freios ABS com EBD', category: 'seguranca' },
  controle_estabilidade: { label: 'Controle de estabilidade', category: 'seguranca' },
  controle_tracao: { label: 'Controle de tração', category: 'seguranca' },
  assist_rampa: { label: 'Assistente de partida em rampa', category: 'seguranca' },
  isofix: { label: 'Fixação Isofix', category: 'seguranca' },
  camera_re: { label: 'Câmera de ré', category: 'seguranca' },
  sensor_estac: { label: 'Sensor de estacionamento', category: 'seguranca' },
  ponto_cego: { label: 'Alerta de ponto cego', category: 'seguranca' },
  frenagem_autonoma: { label: 'Frenagem autônoma de emergência', category: 'seguranca' },
  // conforto
  ar_condicionado: { label: 'Ar-condicionado', category: 'conforto' },
  ar_digital: { label: 'Ar-condicionado digital', category: 'conforto' },
  direcao_eletrica: { label: 'Direção elétrica', category: 'conforto' },
  direcao_hidraulica: { label: 'Direção hidráulica', category: 'conforto' },
  vidros_eletricos: { label: 'Vidros elétricos', category: 'conforto' },
  travas_eletricas: { label: 'Travas elétricas', category: 'conforto' },
  retrovisores_eletricos: { label: 'Retrovisores elétricos', category: 'conforto' },
  volante_regulavel: { label: 'Volante com regulagem de altura', category: 'conforto' },
  computador_bordo: { label: 'Computador de bordo', category: 'conforto' },
  piloto_automatico: { label: 'Piloto automático', category: 'conforto' },
  piloto_adaptativo: { label: 'Piloto automático adaptativo', category: 'conforto' },
  chave_presencial: { label: 'Chave presencial', category: 'conforto' },
  partida_botao: { label: 'Partida por botão', category: 'conforto' },
  bancos_couro: { label: 'Bancos em couro', category: 'conforto' },
  // tecnologia
  multimidia: { label: 'Central multimídia', category: 'tecnologia' },
  espelhamento: { label: 'Espelhamento de celular', category: 'tecnologia' },
  bluetooth: { label: 'Bluetooth', category: 'tecnologia' },
  usb: { label: 'Entrada USB', category: 'tecnologia' },
  radio: { label: 'Rádio', category: 'tecnologia' },
  painel_digital: { label: 'Painel de instrumentos digital', category: 'tecnologia' },
  carregador_inducao: { label: 'Carregador de celular por indução', category: 'tecnologia' },
  wifi: { label: 'Wi-Fi a bordo', category: 'tecnologia' },
  // outros
  rodas_liga: { label: 'Rodas de liga leve', category: 'outros' },
  farois_led: { label: 'Faróis full LED', category: 'outros' },
  farol_neblina: { label: 'Faróis de neblina', category: 'outros' },
  teto_solar: { label: 'Teto solar', category: 'outros' },
  tracao_4x4: { label: 'Tração 4x4', category: 'outros' },
  rack_teto: { label: 'Rack de teto', category: 'outros' },
};

export interface FeatureGroup {
  category: FeatureCategory;
  label: string;
  items: string[];
}

/** Agrupa ids de itens por categoria, na ordem do dicionário. Ids desconhecidos são ignorados. */
export function groupFeatures(ids: string[]): FeatureGroup[] {
  const set = new Set(ids);
  return (Object.keys(FEATURE_CATEGORY_LABEL) as FeatureCategory[])
    .map((category) => ({
      category,
      label: FEATURE_CATEGORY_LABEL[category],
      items: Object.entries(FEATURES)
        .filter(([id, f]) => f.category === category && set.has(id))
        .map(([, f]) => f.label),
    }))
    .filter((g) => g.items.length);
}
