import { BODY_LABEL, FUEL_LABEL, SEAL_LABEL, TRANSMISSION_LABEL } from '../../domain/labels';
import type { BodyType, Facets, Fuel, ListingFilters, Seal, Transmission } from '../../domain/types';
import { BrandFilter, HideFilter, ModelFilter } from './BrandModelFilter';
import { CheckList, GroupTitle, RangeInputs, Section } from './controls';

type Update = (patch: Partial<ListingFilters>) => void;

const opts = <T extends string>(labels: Record<T, string>) =>
  (Object.keys(labels) as T[]).map((value) => ({ value, label: labels[value] }));

const THIS_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 10 }, (_, i) => THIS_YEAR + 1 - i);

const ENGINE_OPTIONS = ['1.0', '1.3', '1.4', '1.5', '1.6', '1.8', '2.0', '2.5', '3.0'];

export function FilterPanel({
  filters: f,
  facets,
  update,
  knownModels,
}: {
  filters: ListingFilters;
  facets: Facets;
  update: Update;
  knownModels: { brand: string; model: string }[];
}) {
  const states = Object.keys(facets.states).sort();
  const hiddenCount = (f.excludeBrands?.length ?? 0) + (f.excludeModels?.length ?? 0);
  const yearChip = (y: number) => f.year?.min === y && f.year?.max === y;

  return (
    <div className="fpanel">
      <Section title="Localização" badge={f.state ? 1 : 0}>
        <label className="fsel">
          <span className="sr">Estado</span>
          <select id="f-uf" value={f.state ?? ''} onChange={(e) => update({ state: e.target.value || undefined })}>
            <option value="">Todo o Brasil</option>
            {states.map((s) => (
              <option key={s} value={s}>
                {s} ({facets.states[s]})
              </option>
            ))}
          </select>
        </label>
      </Section>

      <Section title="Marca" badge={f.brands?.length}>
        <BrandFilter filters={f} facets={facets} update={update} />
      </Section>

      <Section title="Modelo" badge={f.models?.length}>
        <ModelFilter filters={f} facets={facets} update={update} />
      </Section>

      <Section title="Não quero ver" badge={hiddenCount}>
        <HideFilter filters={f} update={update} known={knownModels} />
      </Section>

      <Section title="Ano" badge={f.year ? 1 : 0}>
        <p className="fsub">Escolher um intervalo</p>
        <RangeInputs idPrefix="f-ano" value={f.year} onChange={(year) => update({ year })} placeholders={['Mínimo', 'Máximo']} />
        <p className="fsub">Escolher um ano específico</p>
        <div className="year-chips">
          {YEARS.map((y) => (
            <button
              key={y}
              type="button"
              className={`ychip ${yearChip(y) ? 'ychip--on' : ''}`}
              aria-pressed={yearChip(y)}
              onClick={() => update({ year: yearChip(y) ? undefined : { min: y, max: y } })}
            >
              {y}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Preço" badge={f.price ? 1 : 0}>
        <RangeInputs idPrefix="f-preco" value={f.price} onChange={(price) => update({ price })} unit="R$" placeholders={['Mínimo', 'Máximo']} step={1000} />
      </Section>

      <Section title="Quilometragem" badge={f.km ? 1 : 0}>
        <RangeInputs idPrefix="f-km" value={f.km} onChange={(km) => update({ km })} unit="km" placeholders={['Mínimo', 'Máximo']} step={1000} />
      </Section>

      <Section title="Selos de confiança" badge={f.seals?.length}>
        <div className="seals">
          {(Object.keys(SEAL_LABEL) as Seal[]).map((s) => {
            const on = !!f.seals?.includes(s);
            return (
              <label key={s} className="seal">
                <span>
                  <strong>{SEAL_LABEL[s].title}</strong> <span className="count">({facets.seals[s] ?? 0})</span>
                  <small>{SEAL_LABEL[s].hint}</small>
                </span>
                <input
                  type="checkbox"
                  role="switch"
                  checked={on}
                  onChange={() => update({ seals: on ? f.seals!.filter((x) => x !== s) : [...(f.seals ?? []), s] })}
                />
              </label>
            );
          })}
        </div>
      </Section>

      <GroupTitle>Performance</GroupTitle>

      <Section title="Câmbio" badge={f.transmissions?.length}>
        <CheckList<Transmission>
          options={opts(TRANSMISSION_LABEL)}
          selected={f.transmissions}
          counts={facets.transmissions}
          onChange={(transmissions) => update({ transmissions })}
        />
      </Section>

      <Section title="Combustível" badge={f.fuels?.length}>
        <CheckList<Fuel> options={opts(FUEL_LABEL)} selected={f.fuels} counts={facets.fuels} onChange={(fuels) => update({ fuels })} />
      </Section>

      <Section title="Motorização" badge={f.engine ? 1 : 0} open={false}>
        <div className="range">
          {(['min', 'max'] as const).map((side) => (
            <label key={side}>
              <span className="sr">{side === 'min' ? 'Motorização mínima' : 'Motorização máxima'}</span>
              <select
                id={`f-motor-${side}`}
                value={f.engine?.[side] ?? ''}
                onChange={(e) => {
                  const next = { ...f.engine, [side]: e.target.value ? Number(e.target.value) : undefined };
                  update({ engine: next.min === undefined && next.max === undefined ? undefined : next });
                }}
              >
                <option value="">{side === 'min' ? 'De' : 'Até'}</option>
                {ENGINE_OPTIONS.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      </Section>

      <Section title="Potência" badge={f.power ? 1 : 0} open={false}>
        <RangeInputs idPrefix="f-cv" value={f.power} onChange={(power) => update({ power })} unit="cv" placeholders={['Mínimo', 'Máximo']} />
      </Section>

      <GroupTitle>Estilo</GroupTitle>

      <Section title="Carroceria" badge={f.bodies?.length}>
        <CheckList<BodyType> options={opts(BODY_LABEL)} selected={f.bodies} counts={facets.bodies} onChange={(bodies) => update({ bodies })} />
      </Section>
    </div>
  );
}
