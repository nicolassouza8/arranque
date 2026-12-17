// Tipos de domínio. Não dependem de React nem de onde os dados vêm,
// então servem igual pro front, pra uma API futura ou pra um app.

export type Transmission = 'manual' | 'automatico' | 'automatizado' | 'cvt';
export type Fuel = 'flex' | 'gasolina' | 'etanol' | 'diesel' | 'hibrido' | 'eletrico';
export type BodyType = 'hatch' | 'sedan' | 'suv' | 'picape' | 'minivan' | 'coupe';

/** Ficha técnica de uma versão de carro. */
export interface TechSpec {
  engine: string; // ex.: "1.0 Turbo"
  displacementCc: number;
  powerCv: number; // potência máxima (etanol, quando flex)
  torqueKgfm: number;
  transmission: Transmission;
  gears: number;
  fuel: Fuel;
  doors: number;
  bodyType: BodyType;
}

/** Versão de referência no catálogo de fichas técnicas. */
export interface CatalogVersion {
  id: string;
  brand: string;
  model: string;
  version: string;
  yearFrom: number;
  yearTo: number;
  spec: TechSpec;
  /** ids de itens de série (ver src/data/features.ts) */
  features?: string[];
}

// ---------- Conferência da ficha técnica ----------

/**
 * conferida / divergente: anunciante preencheu a ficha COMPLETA e ela foi comparada com a de fábrica.
 * sem_referencia: ficha completa, mas a versão não está no catálogo (nada a comparar).
 * nao_informada: anunciante não preencheu (ou deixou incompleta) -> exibimos a base de referência, sem selo.
 */
export type SpecCheckStatus = 'conferida' | 'divergente' | 'sem_referencia' | 'nao_informada';

export interface SpecDivergence {
  field: keyof TechSpec;
  label: string;
  declared: string;
  reference: string;
}

export interface SpecCheckResult {
  status: SpecCheckStatus;
  divergences: SpecDivergence[];
  referenceVersionId?: string;
  checkedAt: string;
}

// ---------- Validação do câmbio ----------

/** Rótulo genérico: o que dá pra ver numa foto é "tem pedal/alavanca H" ou não. */
export type TransmissionKind = 'manual' | 'automatico';

export interface PhotoAnalysis {
  verdict: TransmissionKind | 'inconclusivo';
  confidence: number; // 0..1
  /** índice da foto que embasou o veredito */
  photoIndex?: number;
  detector: string; // nome do detector usado
  note?: string;
}

export type TransmissionCheckStatus =
  | 'confirmado_por_imagem' // a foto bate com o declarado
  | 'divergente_imagem' // a foto contradiz o declarado
  | 'nao_validavel'; // não deu pra concluir pela foto -> disclaimer

export interface TransmissionCheck {
  status: TransmissionCheckStatus;
  declared: Transmission;
  /** câmbio que o catálogo diz existir pra essa versão (se houver referência) */
  catalog?: Transmission;
  photo: PhotoAnalysis;
  disclaimer?: string;
}

// ---------- Anúncio ----------

/** Ficha exibida no anúncio. Câmbio é sempre conhecido; os demais podem faltar em versões fora do catálogo. */
export type ListingSpec = Partial<TechSpec> & Pick<TechSpec, 'transmission'>;

/** De onde veio a ficha exibida. */
export type SpecSource = 'anunciante' | 'referencia' | 'minima';

export interface Listing {
  id: string;
  versionId?: string; // id no catálogo, se o anunciante escolheu uma versão de referência
  brand: string;
  model: string;
  version: string;
  manufactureYear: number;
  modelYear: number;
  mileageKm: number;
  priceBrl: number;
  color: string;
  city: string;
  state: string;
  description: string;
  photos: string[]; // URLs ou data URLs
  /** ficha preenchida pelo anunciante; só existe quando ele preencheu TODOS os campos */
  declaredSpec?: TechSpec;
  /** ficha exibida: a do anunciante ou, sem ela, a da base de referência da versão */
  spec: ListingSpec;
  specSource: SpecSource;
  specCheck: SpecCheckResult;
  transmissionCheck: TransmissionCheck;
  createdAt: string;
  seed?: boolean; // anúncio de exemplo (não editável)
}

export type NewListingInput = Omit<Listing, 'id' | 'createdAt' | 'specCheck' | 'transmissionCheck' | 'seed' | 'spec' | 'specSource'> & {
  /** câmbio informado no cadastro básico; usado quando não há ficha completa nem versão de referência */
  transmission?: Transmission;
};

/** Selos de confiança do site (equivalem aos "Vistoriado", "Selo Montadora" de outros sites). */
export type Seal = 'ficha_conferida' | 'cambio_foto';

export type SortKey = 'recentes' | 'menor_preco' | 'maior_preco' | 'menor_km' | 'mais_novo' | 'mais_antigo';

/** Faixa numérica; qualquer ponta pode ficar aberta. */
export interface Range {
  min?: number;
  max?: number;
}

/** Chave de modelo: "Marca|Modelo" (ex.: "Renault|Kwid"), pois o mesmo nome pode existir em marcas diferentes. */
export type ModelKey = string;

export interface ListingFilters {
  text?: string;
  state?: string; // UF
  brands?: string[]; // incluir só estas marcas
  models?: ModelKey[]; // incluir só estes modelos
  excludeBrands?: string[]; // nunca mostrar estas marcas
  excludeModels?: ModelKey[]; // nunca mostrar estes modelos
  year?: Range;
  price?: Range;
  km?: Range;
  power?: Range; // cv
  engine?: Range; // litros (1.0, 1.6…)
  transmissions?: Transmission[];
  fuels?: Fuel[];
  bodies?: BodyType[];
  seals?: Seal[];
  sort?: SortKey;
}

/** Contagem de anúncios por opção de filtro (o "(1.234)" ao lado de cada opção). */
export interface Facets {
  brands: Record<string, number>;
  models: Record<ModelKey, number>;
  states: Record<string, number>;
  transmissions: Partial<Record<Transmission, number>>;
  fuels: Partial<Record<Fuel, number>>;
  bodies: Partial<Record<BodyType, number>>;
  seals: Partial<Record<Seal, number>>;
}

export interface SearchResult {
  items: Listing[];
  total: number;
  facets: Facets;
}
