import { BODY_LABEL, FUEL_LABEL, SEAL_LABEL, TRANSMISSION_LABEL } from '../../domain/labels';
import type { ListingFilters } from '../../domain/types';
import { splitModelKey } from '../../services/listings/filters';
import { formatPrice } from '../../lib/format';
import { formatRange } from './controls';

type Update = (patch: Partial<ListingFilters>) => void;

interface Chip {
  key: string;
  label: string;
  remove: Partial<ListingFilters>;
  hidden?: boolean;
}

const without = <T,>(list: T[] | undefined, v: T) => list?.filter((x) => x !== v);

/** Chips dos filtros ativos, acima dos resultados. Exclusões aparecem riscadas. */
export function AppliedFilters({ filters: f, update, onClear }: { filters: ListingFilters; update: Update; onClear: () => void }) {
  const chips: Chip[] = [];
  if (f.text) chips.push({ key: 'q', label: `"${f.text}"`, remove: { text: undefined } });
  if (f.state) chips.push({ key: 'uf', label: f.state, remove: { state: undefined } });
  f.brands?.forEach((b) => chips.push({ key: `b${b}`, label: b, remove: { brands: without(f.brands, b) } }));
  f.models?.forEach((k) => {
    const { brand, model } = splitModelKey(k);
    chips.push({ key: `m${k}`, label: `${brand} ${model}`, remove: { models: without(f.models, k) } });
  });
  if (f.year) chips.push({ key: 'ano', label: `Ano ${formatRange(f.year, String)}`, remove: { year: undefined } });
  if (f.price) chips.push({ key: 'preco', label: `Preço ${formatRange(f.price, formatPrice)}`, remove: { price: undefined } });
  if (f.km) chips.push({ key: 'km', label: `${formatRange(f.km)} km`, remove: { km: undefined } });
  if (f.power) chips.push({ key: 'cv', label: `${formatRange(f.power)} cv`, remove: { power: undefined } });
  if (f.engine) chips.push({ key: 'motor', label: `Motor ${formatRange(f.engine, (n) => n.toFixed(1))}`, remove: { engine: undefined } });
  f.transmissions?.forEach((t) => chips.push({ key: `t${t}`, label: TRANSMISSION_LABEL[t], remove: { transmissions: without(f.transmissions, t) } }));
  f.fuels?.forEach((x) => chips.push({ key: `f${x}`, label: FUEL_LABEL[x], remove: { fuels: without(f.fuels, x) } }));
  f.bodies?.forEach((x) => chips.push({ key: `c${x}`, label: BODY_LABEL[x], remove: { bodies: without(f.bodies, x) } }));
  f.seals?.forEach((s) => chips.push({ key: `s${s}`, label: SEAL_LABEL[s].title, remove: { seals: without(f.seals, s) } }));
  f.excludeBrands?.forEach((b) => chips.push({ key: `xb${b}`, label: b, hidden: true, remove: { excludeBrands: without(f.excludeBrands, b) } }));
  f.excludeModels?.forEach((k) => {
    const { brand, model } = splitModelKey(k);
    chips.push({ key: `xm${k}`, label: `${brand} ${model}`, hidden: true, remove: { excludeModels: without(f.excludeModels, k) } });
  });

  if (!chips.length) return null;
  const hasRegular = chips.some((c) => !c.hidden);

  return (
    <div className="applied" aria-label="Filtros aplicados">
      {chips.map((c) => (
        <button
          key={c.key}
          type="button"
          className={`chip ${c.hidden ? 'chip--hidden' : ''}`}
          onClick={() => update(c.remove)}
          aria-label={c.hidden ? `Voltar a mostrar ${c.label}` : `Remover filtro ${c.label}`}
          title={c.hidden ? 'Oculto da busca: clique para voltar a mostrar' : 'Remover filtro'}
        >
          {c.hidden ? <s>{c.label}</s> : c.label} <span aria-hidden="true">×</span>
        </button>
      ))}
      {hasRegular && (
        <button type="button" className="link-btn" onClick={onClear}>
          Limpar filtros
        </button>
      )}
    </div>
  );
}
