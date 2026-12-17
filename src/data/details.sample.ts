/**
 * Ficha completa por versão (motorização, desempenho, chassi, dimensões).
 * DADOS DE EXEMPLO, valores aproximados para o protótipo: substituir por fonte oficial.
 * Dimensões costumam ser iguais entre versões do mesmo modelo, por isso ficam por modelo.
 */

export type Aspiration = 'aspirado' | 'turbo' | 'turbodiesel';
export type Drive = 'dianteira' | 'traseira' | '4x4';
export type Steering = 'elétrica' | 'hidráulica' | 'mecânica';

export interface VehicleDetails {
  engine: { layout: string; valves: number; aspiration: Aspiration; position: string; drive: Drive; steering: Steering };
  performance: { topSpeedKmh: number; zeroTo100s: number; cityKml: number; highwayKml: number };
  chassis: { frontSuspension: string; rearSuspension: string; frontBrakes: string; rearBrakes: string; wheels: string; tires: string };
  dimensions: {
    lengthMm: number;
    widthMm: number;
    heightMm: number;
    wheelbaseMm: number;
    weightKg: number;
    payloadKg: number;
    trunkL: number;
    tankL: number;
    seats: number;
    /** rótulo do volume de carga quando não é porta-malas (ex.: caçamba) */
    trunkLabel?: string;
  };
}

type Dim = VehicleDetails['dimensions'];
type Chassis = VehicleDetails['chassis'];

const MCPHERSON = 'Independente, McPherson';
const TORCAO = 'Semi-independente, eixo de torção';
const DISCO_V = 'Disco ventilado';
const TAMBOR = 'Tambor';

const DIM: Record<string, Dim> = {
  onix: { lengthMm: 4163, widthMm: 1730, heightMm: 1476, wheelbaseMm: 2551, weightKg: 1060, payloadKg: 400, trunkL: 275, tankL: 44, seats: 5 },
  hb20: { lengthMm: 3940, widthMm: 1720, heightMm: 1470, wheelbaseMm: 2530, weightKg: 1050, payloadKg: 420, trunkL: 300, tankL: 50, seats: 5 },
  polo: { lengthMm: 4057, widthMm: 1751, heightMm: 1468, wheelbaseMm: 2564, weightKg: 1070, payloadKg: 450, trunkL: 300, tankL: 52, seats: 5 },
  argo: { lengthMm: 3998, widthMm: 1724, heightMm: 1501, wheelbaseMm: 2521, weightKg: 1100, payloadKg: 400, trunkL: 300, tankL: 48, seats: 5 },
  corolla: { lengthMm: 4630, widthMm: 1780, heightMm: 1455, wheelbaseMm: 2700, weightKg: 1340, payloadKg: 420, trunkL: 470, tankL: 50, seats: 5 },
  renegade: { lengthMm: 4268, widthMm: 1805, heightMm: 1690, wheelbaseMm: 2570, weightKg: 1430, payloadKg: 430, trunkL: 320, tankL: 55, seats: 5 },
  kwid: { lengthMm: 3680, widthMm: 1579, heightMm: 1474, wheelbaseMm: 2423, weightKg: 790, payloadKg: 360, trunkL: 290, tankL: 38, seats: 5 },
  duster: { lengthMm: 4341, widthMm: 1822, heightMm: 1693, wheelbaseMm: 2673, weightKg: 1300, payloadKg: 420, trunkL: 475, tankL: 50, seats: 5 },
  mobi: { lengthMm: 3566, widthMm: 1633, heightMm: 1502, wheelbaseMm: 2305, weightKg: 930, payloadKg: 400, trunkL: 215, tankL: 47, seats: 5 },
  tcross: { lengthMm: 4199, widthMm: 1760, heightMm: 1568, wheelbaseMm: 2651, weightKg: 1230, payloadKg: 440, trunkL: 373, tankL: 52, seats: 5 },
  toro: { lengthMm: 4915, widthMm: 1844, heightMm: 1735, wheelbaseMm: 2982, weightKg: 1800, payloadKg: 1000, trunkL: 937, tankL: 60, seats: 5, trunkLabel: 'Caçamba' },
  fusca: { lengthMm: 4060, widthMm: 1550, heightMm: 1500, wheelbaseMm: 2400, weightKg: 830, payloadKg: 350, trunkL: 140, tankL: 40, seats: 5 },
  corsa: { lengthMm: 3729, widthMm: 1608, heightMm: 1394, wheelbaseMm: 2443, weightKg: 880, payloadKg: 400, trunkL: 260, tankL: 46, seats: 5 },
  uno: { lengthMm: 3644, widthMm: 1548, heightMm: 1445, wheelbaseMm: 2361, weightKg: 850, payloadKg: 400, trunkL: 290, tankL: 50, seats: 5 },
  civic: { lengthMm: 4525, widthMm: 1752, heightMm: 1450, wheelbaseMm: 2700, weightKg: 1250, payloadKg: 400, trunkL: 340, tankL: 50, seats: 5 },
};

const compact = (wheels: string, tires: string, rearDisc = false): Chassis => ({
  frontSuspension: MCPHERSON,
  rearSuspension: TORCAO,
  frontBrakes: DISCO_V,
  rearBrakes: rearDisc ? 'Disco sólido' : TAMBOR,
  wheels,
  tires,
});

const eng = (layout: string, valves: number, aspiration: Aspiration, steering: Steering = 'elétrica', drive: Drive = 'dianteira') => ({
  layout,
  valves,
  aspiration,
  position: drive === 'traseira' ? 'Traseiro, longitudinal' : 'Dianteiro, transversal',
  drive,
  steering,
});

const perf = (topSpeedKmh: number, zeroTo100s: number, cityKml: number, highwayKml: number) => ({ topSpeedKmh, zeroTo100s, cityKml, highwayKml });

export const DETAILS: Record<string, VehicleDetails> = {
  'chevrolet-onix-1.0-lt-mt': { engine: eng('3 cilindros em linha', 12, 'aspirado'), performance: perf(170, 13.5, 13.1, 15.8), chassis: compact('Aço, aro 15"', '185/65 R15'), dimensions: { ...DIM.onix, weightKg: 1034 } },
  'chevrolet-onix-1.0t-premier-at': { engine: eng('3 cilindros em linha', 12, 'turbo'), performance: perf(189, 10.1, 11.7, 14.4), chassis: compact('Liga leve, aro 16"', '195/55 R16'), dimensions: { ...DIM.onix, weightKg: 1110 } },
  'hyundai-hb20-1.0-comfort-mt': { engine: eng('3 cilindros em linha', 12, 'aspirado'), performance: perf(165, 14.2, 13.0, 15.0), chassis: compact('Aço, aro 14"', '175/70 R14'), dimensions: { ...DIM.hb20, weightKg: 1010 } },
  'hyundai-hb20-1.0t-platinum-at': { engine: eng('3 cilindros em linha', 12, 'turbo'), performance: perf(190, 10.0, 11.4, 13.9), chassis: compact('Liga leve, aro 16"', '195/55 R16'), dimensions: { ...DIM.hb20, weightKg: 1110 } },
  'vw-polo-1.0-mpi-mt': { engine: eng('3 cilindros em linha', 12, 'aspirado'), performance: perf(173, 13.9, 12.7, 14.6), chassis: compact('Aço, aro 15"', '185/65 R15'), dimensions: { ...DIM.polo, weightKg: 1045 } },
  'vw-polo-1.0-tsi-highline-at': { engine: eng('3 cilindros em linha', 12, 'turbo'), performance: perf(196, 9.2, 11.3, 13.7), chassis: compact('Liga leve, aro 16"', '195/55 R16'), dimensions: { ...DIM.polo, weightKg: 1140 } },
  'fiat-argo-1.0-drive-mt': { engine: eng('3 cilindros em linha', 6, 'aspirado'), performance: perf(158, 14.2, 13.4, 14.7), chassis: compact('Aço, aro 14"', '175/65 R14'), dimensions: { ...DIM.argo, weightKg: 1085 } },
  'fiat-argo-1.3-drive-cvt': { engine: eng('4 cilindros em linha', 8, 'aspirado'), performance: perf(172, 12.6, 11.9, 13.4), chassis: compact('Liga leve, aro 15"', '185/60 R15'), dimensions: { ...DIM.argo, weightKg: 1150 } },
  'toyota-corolla-2.0-xei-cvt': {
    engine: eng('4 cilindros em linha', 16, 'aspirado'),
    performance: perf(205, 9.2, 11.2, 13.4),
    chassis: { frontSuspension: MCPHERSON, rearSuspension: 'Independente, multilink', frontBrakes: DISCO_V, rearBrakes: 'Disco sólido', wheels: 'Liga leve, aro 16"', tires: '205/55 R16' },
    dimensions: DIM.corolla,
  },
  'jeep-renegade-1.3t-longitude-at': {
    engine: eng('4 cilindros em linha', 16, 'turbo'),
    performance: perf(206, 8.8, 10.2, 12.0),
    chassis: { frontSuspension: MCPHERSON, rearSuspension: 'Independente, McPherson', frontBrakes: DISCO_V, rearBrakes: 'Disco sólido', wheels: 'Liga leve, aro 17"', tires: '215/60 R17' },
    dimensions: DIM.renegade,
  },
  'renault-kwid-1.0-zen-mt': { engine: eng('3 cilindros em linha', 12, 'aspirado'), performance: perf(156, 14.5, 14.9, 15.6), chassis: compact('Aço, aro 14"', '165/70 R14'), dimensions: DIM.kwid },
  'renault-duster-1.6-cvt': { engine: eng('4 cilindros em linha', 16, 'aspirado'), performance: perf(170, 12.9, 10.6, 11.8), chassis: compact('Liga leve, aro 16"', '215/65 R16'), dimensions: DIM.duster },
  'fiat-mobi-1.0-like-mt': { engine: eng('4 cilindros em linha', 8, 'aspirado'), performance: perf(151, 14.2, 13.5, 14.8), chassis: compact('Aço, aro 14"', '175/65 R14'), dimensions: DIM.mobi },
  'vw-tcross-1.0-tsi-at': { engine: eng('3 cilindros em linha', 12, 'turbo'), performance: perf(186, 10.1, 11.1, 12.9), chassis: compact('Liga leve, aro 17"', '205/60 R17'), dimensions: DIM.tcross },
  'fiat-toro-2.0-diesel-at': {
    engine: eng('4 cilindros em linha', 16, 'turbodiesel', 'elétrica', '4x4'),
    performance: perf(190, 10.4, 9.9, 11.8),
    chassis: { frontSuspension: MCPHERSON, rearSuspension: 'Independente, multilink', frontBrakes: DISCO_V, rearBrakes: 'Disco sólido', wheels: 'Liga leve, aro 18"', tires: '225/60 R18' },
    dimensions: DIM.toro,
  },
  'vw-fusca-1.6-93': {
    engine: eng('4 cilindros opostos (boxer)', 8, 'aspirado', 'mecânica', 'traseira'),
    performance: perf(135, 20.5, 9.5, 12.0),
    chassis: { frontSuspension: 'Independente, braços arrastados com barras de torção', rearSuspension: 'Semieixos oscilantes com barras de torção', frontBrakes: 'Disco sólido', rearBrakes: TAMBOR, wheels: 'Aço, aro 15"', tires: '155 R15' },
    dimensions: DIM.fusca,
  },
  'chevrolet-corsa-1.0-wind': { engine: eng('4 cilindros em linha', 8, 'aspirado', 'mecânica'), performance: perf(150, 17.0, 11.5, 15.0), chassis: compact('Aço, aro 13"', '165/70 R13'), dimensions: DIM.corsa },
  'fiat-uno-mille-fire': { engine: eng('4 cilindros em linha', 8, 'aspirado', 'mecânica'), performance: perf(152, 15.0, 12.0, 15.5), chassis: { ...compact('Aço, aro 13"', '165/70 R13'), rearSuspension: 'Eixo rígido com molas semielípticas' }, dimensions: DIM.uno },
  'honda-civic-1.8-lxs-at': {
    engine: eng('4 cilindros em linha', 16, 'aspirado', 'hidráulica'),
    performance: perf(190, 11.3, 9.8, 12.4),
    chassis: { frontSuspension: MCPHERSON, rearSuspension: 'Independente, multilink', frontBrakes: DISCO_V, rearBrakes: 'Disco sólido', wheels: 'Liga leve, aro 16"', tires: '205/55 R16' },
    dimensions: DIM.civic,
  },
};
