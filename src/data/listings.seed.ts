import catalog from './catalog.sample.json';
import type { CatalogVersion, Listing, TechSpec } from '../domain/types';
import { resolveListingSpec } from '../services/specs/specCheck';
import { buildTransmissionCheck } from '../services/transmission/transmissionCheck';
import { mockPhotos } from './mockPhotos';

const versions = catalog.versions as CatalogVersion[];
const byId = (id: string) => versions.find((v) => v.id === id)!;

interface SeedInput {
  id: string;
  versionId: string;
  year: number;
  km: number;
  price: number;
  color: string;
  city: string;
  state: string;
  description: string;
  daysAgo: number;
  /** o vendedor preencheu a ficha completa? (sem isso, o anúncio usa a base de referência) */
  sellerSpec?: boolean;
  /** sobrescreve campos da ficha preenchida pra simular anúncio com dado errado (implica sellerSpec) */
  specOverride?: Partial<TechSpec>;
}

function makeSeed(s: SeedInput): Listing {
  const ref = byId(s.versionId);
  const declared = s.sellerSpec || s.specOverride ? { ...ref.spec, ...s.specOverride } : undefined;
  const resolved = resolveListingSpec(declared, ref, s.year);
  return {
    id: s.id,
    versionId: ref.id,
    brand: ref.brand,
    model: ref.model,
    version: ref.version,
    manufactureYear: s.year - 1,
    modelYear: s.year,
    mileageKm: s.km,
    priceBrl: s.price,
    color: s.color,
    city: s.city,
    state: s.state,
    description: s.description,
    // fotos ilustrativas; o interior mostra o câmbio REAL da versão (útil pra testar divergências)
    photos: mockPhotos(s.color, ref.spec.bodyType, ref.spec.transmission),
    ...resolved,
    transmissionCheck: buildTransmissionCheck(
      resolved.spec.transmission,
      { verdict: 'inconclusivo', confidence: 0, detector: 'nenhum', note: 'Sem modelo de visão.' },
      ref.spec.transmission,
    ),
    createdAt: new Date(Date.now() - s.daysAgo * 86_400_000).toISOString(),
    seed: true,
  };
}

export const SEED_LISTINGS: Listing[] = [
  makeSeed({
    id: 'seed-onix-premier', versionId: 'chevrolet-onix-1.0t-premier-at', year: 2023, km: 28500, price: 92900,
    color: 'Branco', city: 'São Paulo', state: 'SP', daysAgo: 1,
    sellerSpec: true,
    description: 'Único dono, sempre revisado na concessionária, com manual e chave reserva. Pneus trocados há 5 mil km e para-brisa original. Nunca bateu: aceito vistoria cautelar.',
  }),
  makeSeed({
    id: 'seed-hb20-comfort', versionId: 'hyundai-hb20-1.0-comfort-mt', year: 2022, km: 41200, price: 67900,
    color: 'Prata', city: 'Campinas', state: 'SP', daysAgo: 2,
    description: 'Carro de garagem, usado só no fim de semana. Pneus novos, bateria trocada este ano e revisão dos 40 mil feita. IPVA 2026 pago.',
    specOverride: { powerCv: 90 }, // potência declarada acima da ficha -> divergência
  }),
  makeSeed({
    id: 'seed-polo-mpi', versionId: 'vw-polo-1.0-mpi-mt', year: 2021, km: 55800, price: 63500,
    color: 'Cinza', city: 'Curitiba', state: 'PR', daysAgo: 3,
    description: 'Econômico e ótimo pra cidade. Correia dentada trocada aos 50 mil km, com nota. Pequeno risco no para-choque traseiro, nada estrutural.',
    specOverride: { transmission: 'automatico', gears: 6 }, // essa versão é manual -> divergência
  }),
  makeSeed({
    id: 'seed-corolla-xei', versionId: 'toyota-corolla-2.0-xei-cvt', year: 2022, km: 33000, price: 139900,
    color: 'Preto', city: 'Belo Horizonte', state: 'MG', daysAgo: 4,
    sellerSpec: true,
    description: 'Blindagem nível III-A com certificado do Exército e laudo cautelar aprovado. Revisões na rede Toyota, interior impecável, sem cheiro de cigarro.',
  }),
  makeSeed({
    id: 'seed-argo-drive', versionId: 'fiat-argo-1.0-drive-mt', year: 2023, km: 18900, price: 71900,
    color: 'Vermelho', city: 'Porto Alegre', state: 'RS', daysAgo: 5,
    sellerSpec: true,
    description: 'Ainda na garantia de fábrica até 2026. Único dono, todas as revisões no plano da concessionária. Aceito troca por carro de menor valor.',
  }),
  makeSeed({
    id: 'seed-renegade', versionId: 'jeep-renegade-1.3t-longitude-at', year: 2023, km: 24700, price: 128900,
    color: 'Azul', city: 'Rio de Janeiro', state: 'RJ', daysAgo: 6,
    description: 'Teto solar e pacote de tecnologia. Revisões em dia na rede, pneus com 70% de vida. Ideal para viagem: porta-malas grande e rack de teto.',
  }),
  makeSeed({
    id: 'seed-kwid-zen', versionId: 'renault-kwid-1.0-zen-mt', year: 2022, km: 37400, price: 52900,
    color: 'Laranja', city: 'Guarulhos', state: 'SP', daysAgo: 1,
    description: 'Muito econômico, faz 14 km/l na cidade. Ideal para trabalhar com aplicativo. Revisão recente com troca de óleo, filtros e pastilhas.',
  }),
  makeSeed({
    id: 'seed-kwid-bh', versionId: 'renault-kwid-1.0-zen-mt', year: 2021, km: 52100, price: 47500,
    color: 'Branco', city: 'Belo Horizonte', state: 'MG', daysAgo: 7,
    description: 'Revisado e com IPVA pago. Usado só na cidade, sempre em garagem. Manual do proprietário, chave reserva e nota fiscal da compra.',
  }),
  makeSeed({
    id: 'seed-duster', versionId: 'renault-duster-1.6-cvt', year: 2022, km: 44800, price: 94900,
    color: 'Cinza', city: 'São Paulo', state: 'SP', daysAgo: 2,
    description: 'Multimídia com espelhamento e câmera de ré. Câmbio CVT revisado com troca de fluido. Excelente para estrada de terra e sítio.',
  }),
  makeSeed({
    id: 'seed-mobi', versionId: 'fiat-mobi-1.0-like-mt', year: 2023, km: 15200, price: 56900,
    color: 'Branco', city: 'Salvador', state: 'BA', daysAgo: 3,
    description: 'Único dono, ainda na garantia. Fácil de estacionar e barato de manter. Acompanha tapetes e película nos vidros.',
  }),
  makeSeed({
    id: 'seed-tcross', versionId: 'vw-tcross-1.0-tsi-at', year: 2023, km: 21900, price: 124900,
    color: 'Azul', city: 'Campinas', state: 'SP', daysAgo: 4,
    sellerSpec: true,
    description: 'Pacote de segurança completo. Sem detalhes de lataria, pneus novos, revisões na rede VW. Garantia de fábrica até 2026.',
  }),
  makeSeed({
    id: 'seed-toro', versionId: 'fiat-toro-2.0-diesel-at', year: 2022, km: 68300, price: 149900,
    color: 'Preto', city: 'Goiânia', state: 'GO', daysAgo: 5,
    description: 'Diesel 4x4 com capota marítima e protetor de caçamba. Revisões em dia, ótimo para trabalho e viagem. Engate de reboque instalado.',
    specOverride: { powerCv: 190 },
  }),
  makeSeed({
    id: 'seed-onix-lt', versionId: 'chevrolet-onix-1.0-lt-mt', year: 2021, km: 49800, price: 64900,
    color: 'Prata', city: 'Recife', state: 'PE', daysAgo: 6,
    description: 'Bem conservado, com manual e chave reserva. Pneus Pirelli novos e alinhamento recente. Documento em dia, pronto para transferir.',
  }),
  makeSeed({
    id: 'seed-hb20-platinum', versionId: 'hyundai-hb20-1.0t-platinum-at', year: 2023, km: 19800, price: 99900,
    color: 'Vermelho', city: 'Florianópolis', state: 'SC', daysAgo: 8,
    description: 'Teto bicolor e faróis full LED. Revisões na rede Hyundai, ainda na garantia de 5 anos. Película e tapetes de borracha inclusos.',
  }),
  makeSeed({
    id: 'seed-fusca', versionId: 'vw-fusca-1.6-93', year: 1995, km: 98000, price: 38900,
    color: 'Azul', city: 'Sorocaba', state: 'SP', daysAgo: 2,
    description: 'Fusca Itamar original, motor 1.6 a gasolina revisado. Lataria sem ferrugem estrutural, pintura antiga com detalhes. Ótimo para projeto, restauração ou coleção.',
  }),
  makeSeed({
    id: 'seed-corsa-wind', versionId: 'chevrolet-corsa-1.0-wind', year: 2000, km: 187000, price: 12900,
    color: 'Verde', city: 'Londrina', state: 'PR', daysAgo: 3,
    description: 'Carro de entrada com mecânica simples e peças baratas. Documentação em dia e sem multas. Funilaria com marcas de uso; motor sem fumaça.',
  }),
  makeSeed({
    id: 'seed-uno-mille', versionId: 'fiat-uno-mille-fire', year: 2008, km: 154000, price: 18900,
    color: 'Branco', city: 'Ribeirão Preto', state: 'SP', daysAgo: 4,
    description: 'Econômico, pneus meia-vida e embreagem trocada recentemente. Bom para primeiro carro ou trabalho. Já fica isento de IPVA no ano que vem.',
  }),
  makeSeed({
    id: 'seed-civic-lxs', versionId: 'honda-civic-1.8-lxs-at', year: 2010, km: 142000, price: 45900,
    color: 'Prata', city: 'Niterói', state: 'RJ', daysAgo: 5,
    sellerSpec: true,
    description: 'Automático, revisões em dia e interior bem conservado. Suspensão revisada com amortecedores novos. Não paga mais IPVA no RJ.',
  }),
];
