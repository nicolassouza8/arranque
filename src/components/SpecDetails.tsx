import { useState } from 'react';
import type { VehicleDetails } from '../data/details.sample';

const int = new Intl.NumberFormat('pt-BR');
const dec = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1, minimumFractionDigits: 1 });

const mm = (v: number) => `${int.format(v)} mm`;
const km = (v: number) => `${int.format(Math.round(v))} km`;
const meters = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2, minimumFractionDigits: 2 });

type Row = [label: string, value: string];
interface Block {
  id: string;
  title: string;
  /** resumo exibido no cabeçalho fechado */
  peek: string;
  rows: Row[];
}

function blocks(d: VehicleDetails): Block[] {
  const { engine: e, performance: p, chassis: c, dimensions: s } = d;
  return [
    {
      id: 'dim',
      title: 'Dimensões e capacidades',
      peek: `${meters.format(s.lengthMm / 1000)} m de comprimento · ${(s.trunkLabel ?? 'porta-malas').toLowerCase()} de ${int.format(s.trunkL)} L`,
      rows: [
        ['Comprimento', mm(s.lengthMm)],
        ['Largura', mm(s.widthMm)],
        ['Altura', mm(s.heightMm)],
        ['Entre-eixos', mm(s.wheelbaseMm)],
        [s.trunkLabel ?? 'Porta-malas', `${int.format(s.trunkL)} litros`],
        ['Tanque de combustível', `${int.format(s.tankL)} litros`],
        ['Peso em ordem de marcha', `${int.format(s.weightKg)} kg`],
        ['Carga útil', `${int.format(s.payloadKg)} kg`],
        ['Ocupantes', String(s.seats)],
      ],
    },
    {
      id: 'perf',
      title: 'Desempenho e consumo',
      peek: `${dec.format(p.cityKml)} km/l na cidade · 0-100 em ${dec.format(p.zeroTo100s)} s`,
      rows: [
        ['Velocidade máxima', `${int.format(p.topSpeedKmh)} km/h`],
        ['0 a 100 km/h', `${dec.format(p.zeroTo100s)} s`],
        ['Consumo na cidade', `${dec.format(p.cityKml)} km/l`],
        ['Consumo na estrada', `${dec.format(p.highwayKml)} km/l`],
        ['Autonomia na cidade', km(p.cityKml * s.tankL)],
        ['Autonomia na estrada', km(p.highwayKml * s.tankL)],
      ],
    },
    {
      id: 'motor',
      title: 'Motorização',
      peek: `${e.layout}, ${e.aspiration}`,
      rows: [
        ['Tipo', e.layout],
        ['Válvulas', String(e.valves)],
        ['Alimentação', e.aspiration[0].toUpperCase() + e.aspiration.slice(1)],
        ['Posição', e.position],
        ['Tração', e.drive === '4x4' ? '4x4' : e.drive[0].toUpperCase() + e.drive.slice(1)],
        ['Direção', e.steering[0].toUpperCase() + e.steering.slice(1)],
      ],
    },
    {
      id: 'chassi',
      title: 'Suspensão, freios e rodas',
      peek: `${c.wheels} · ${c.tires}`,
      rows: [
        ['Suspensão dianteira', c.frontSuspension],
        ['Suspensão traseira', c.rearSuspension],
        ['Freio dianteiro', c.frontBrakes],
        ['Freio traseiro', c.rearBrakes],
        ['Rodas', c.wheels],
        ['Pneus', c.tires],
      ],
    },
  ];
}

/**
 * Ficha completa em blocos expansíveis (como em sites de ficha técnica):
 * dimensões, desempenho/consumo, motorização e chassi. Vem da base de referência da versão.
 */
export function SpecDetails({ details }: { details: VehicleDetails }) {
  const list = blocks(details);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const allOpen = list.every((b) => open[b.id]);

  return (
    <div className="xspec">
      <div className="xspec__head">
        <h3>Ficha completa</h3>
        <button
          type="button"
          className="link-btn"
          onClick={() => setOpen(Object.fromEntries(list.map((b) => [b.id, !allOpen])))}
        >
          {allOpen ? 'Recolher tudo' : 'Expandir tudo'}
        </button>
      </div>
      {list.map((b) => (
        <details
          key={b.id}
          className="xspec__block"
          open={!!open[b.id]}
          onToggle={(e) => {
            const isOpen = (e.currentTarget as HTMLDetailsElement).open;
            setOpen((o) => (o[b.id] === isOpen ? o : { ...o, [b.id]: isOpen }));
          }}
        >
          <summary>
            <span className="xspec__title">{b.title}</span>
            <span className="xspec__peek">{b.peek}</span>
          </summary>
          <dl className="xspec__rows">
            {b.rows.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </details>
      ))}
      <p className="muted small xspec__note">Dados da base de referência da versão (valores de exemplo, aproximados).</p>
    </div>
  );
}
