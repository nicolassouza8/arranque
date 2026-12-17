import { useMemo, useState } from 'react';
import type { Facets, ListingFilters, ModelKey } from '../../domain/types';
import { modelKey, normalize, splitModelKey } from '../../services/listings/filters';

type Update = (patch: Partial<ListingFilters>) => void;

const TOP = 8;

const toggle = <T,>(list: T[] = [], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

function HideButton({ hidden, name, onClick }: { hidden: boolean; name: string; onClick: () => void }) {
  return (
    <button
      type="button"
      className={`hide-btn ${hidden ? 'hide-btn--on' : ''}`}
      onClick={onClick}
      aria-label={hidden ? `Voltar a mostrar ${name}` : `Ocultar ${name} da busca`}
      title={hidden ? `Voltar a mostrar ${name}` : `Ocultar ${name}`}
    >
      {hidden ? 'Mostrar' : (
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <path d="M5 15 15 5" stroke="currentColor" strokeWidth="1.8" />
        </svg>
      )}
    </button>
  );
}

export function BrandFilter({ filters: f, facets, update }: { filters: ListingFilters; facets: Facets; update: Update }) {
  const [q, setQ] = useState('');
  const [all, setAll] = useState(false);

  const brands = useMemo(() => {
    const names = new Set([...Object.keys(facets.brands), ...(f.excludeBrands ?? []), ...(f.brands ?? [])]);
    return [...names].sort((a, b) => (facets.brands[b] ?? 0) - (facets.brands[a] ?? 0) || a.localeCompare(b));
  }, [facets.brands, f.excludeBrands, f.brands]);

  const shown = q ? brands.filter((b) => normalize(b).includes(normalize(q))) : all ? brands : brands.slice(0, TOP);

  return (
    <>
      <input className="fsearch" type="search" placeholder="Buscar marca" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar marca" />
      <div className="checklist">
        {shown.map((b) => {
          const hidden = !!f.excludeBrands?.includes(b);
          const checked = !hidden && !!f.brands?.includes(b);
          return (
            <div key={b} className={`check-row ${hidden ? 'check-row--hidden' : ''}`}>
              <label className="check">
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={hidden}
                  onChange={() =>
                    update({
                      brands: toggle(f.brands, b),
                      // desmarcar a marca também tira os modelos dela
                      models: checked ? f.models?.filter((k) => splitModelKey(k).brand !== b) : f.models,
                    })
                  }
                />
                <span>{b}</span>
                <span className="count">({facets.brands[b] ?? 0})</span>
              </label>
              <HideButton
                hidden={hidden}
                name={b}
                onClick={() =>
                  update({
                    excludeBrands: toggle(f.excludeBrands, b),
                    brands: f.brands?.filter((x) => x !== b),
                    models: f.models?.filter((k) => splitModelKey(k).brand !== b),
                  })
                }
              />
            </div>
          );
        })}
        {!shown.length && <p className="muted small">Nenhuma marca encontrada.</p>}
      </div>
      {!q && brands.length > TOP && (
        <button type="button" className="link-btn" onClick={() => setAll(!all)}>
          {all ? 'Ver menos' : `Ver todas as marcas (${brands.length})`}
        </button>
      )}
    </>
  );
}

export function ModelFilter({ filters: f, facets, update }: { filters: ListingFilters; facets: Facets; update: Update }) {
  const [q, setQ] = useState('');
  const [all, setAll] = useState(false);

  // Só restringe a lista quando o usuário marca uma MARCA. Marcando só modelos, a lista
  // continua completa, pra dar pra somar modelos de marcas diferentes (ex.: Onix + HB20).
  const scopeBrands = new Set(f.brands ?? []);
  const scoped = scopeBrands.size > 0;

  const models = [...new Set<ModelKey>([...Object.keys(facets.models), ...(f.excludeModels ?? []), ...(f.models ?? [])])]
      .filter((k) => !f.excludeBrands?.includes(splitModelKey(k).brand))
      .filter((k) => !scoped || scopeBrands.has(splitModelKey(k).brand) || f.models?.includes(k))
    .sort((a, b) => (facets.models[b] ?? 0) - (facets.models[a] ?? 0) || a.localeCompare(b));

  const label = (k: ModelKey) => {
    const { brand, model } = splitModelKey(k);
    return scoped && scopeBrands.size === 1 && scopeBrands.has(brand) ? model : `${brand} ${model}`;
  };
  const shown = q ? models.filter((k) => normalize(label(k)).includes(normalize(q))) : all ? models : models.slice(0, TOP);

  return (
    <>
      <p className="muted small fhint">{scoped ? `Modelos de ${[...scopeBrands].join(', ')}` : 'Todos os modelos. Escolha uma marca para filtrar.'}</p>
      <input className="fsearch" type="search" placeholder="Buscar modelo" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar modelo" />
      <div className="checklist">
        {shown.map((k) => {
          const hidden = !!f.excludeModels?.includes(k);
          const checked = !hidden && !!f.models?.includes(k);
          return (
            <div key={k} className={`check-row ${hidden ? 'check-row--hidden' : ''}`}>
              <label className="check">
                <input type="checkbox" checked={checked} disabled={hidden} onChange={() => update({ models: toggle(f.models, k) })} />
                <span>{label(k)}</span>
                <span className="count">({facets.models[k] ?? 0})</span>
              </label>
              <HideButton
                hidden={hidden}
                name={label(k)}
                onClick={() => update({ excludeModels: toggle(f.excludeModels, k), models: f.models?.filter((x) => x !== k) })}
              />
            </div>
          );
        })}
        {!shown.length && <p className="muted small">Nenhum modelo encontrado.</p>}
      </div>
      {!q && models.length > TOP && (
        <button type="button" className="link-btn" onClick={() => setAll(!all)}>
          {all ? 'Ver menos' : `Ver todos os modelos (${models.length})`}
        </button>
      )}
    </>
  );
}

/** "Não quero ver": digita uma marca ou modelo e ele some da busca (fica salvo neste navegador). */
export function HideFilter({
  filters: f,
  update,
  known,
}: {
  filters: ListingFilters;
  update: Update;
  known: { brand: string; model: string }[];
}) {
  const [text, setText] = useState('');
  const [msg, setMsg] = useState('');

  const brands = useMemo(() => [...new Set(known.map((k) => k.brand))].sort(), [known]);
  const options = useMemo(() => [...brands, ...known.map((k) => `${k.brand} ${k.model}`).sort()], [brands, known]);

  const add = () => {
    const t = normalize(text.trim());
    if (!t) return;
    const brand = brands.find((b) => normalize(b) === t);
    if (brand) {
      update({
        excludeBrands: [...new Set([...(f.excludeBrands ?? []), brand])],
        brands: f.brands?.filter((b) => b !== brand),
        models: f.models?.filter((k) => splitModelKey(k).brand !== brand),
      });
    } else {
      const m = known.find((k) => normalize(`${k.brand} ${k.model}`) === t) ?? known.find((k) => normalize(k.model) === t);
      if (!m) return setMsg(`Não encontrei "${text.trim()}". Escolha uma opção da lista.`);
      const key = modelKey(m.brand, m.model);
      update({ excludeModels: [...new Set([...(f.excludeModels ?? []), key])], models: f.models?.filter((k) => k !== key) });
    }
    setText('');
    setMsg('');
  };

  const chips = [
    ...(f.excludeBrands ?? []).map((b) => ({ key: `b:${b}`, label: b, remove: () => update({ excludeBrands: f.excludeBrands!.filter((x) => x !== b) }) })),
    ...(f.excludeModels ?? []).map((k) => {
      const { brand, model } = splitModelKey(k);
      return { key: `m:${k}`, label: `${brand} ${model}`, remove: () => update({ excludeModels: f.excludeModels!.filter((x) => x !== k) }) };
    }),
  ];

  return (
    <>
      <p className="muted small fhint">Marcas ou modelos que você não quer ver. Ficam salvos neste navegador.</p>
      <div className="hide-add">
        <input
          id="hide-input"
          list="hide-options"
          value={text}
          placeholder="Ex.: Renault ou Kwid"
          aria-label="Marca ou modelo para ocultar"
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              add();
            }
          }}
        />
        <button type="button" className="btn btn--ghost btn--sm" onClick={add}>
          Ocultar
        </button>
        <datalist id="hide-options">
          {options.map((o) => (
            <option key={o} value={o} />
          ))}
        </datalist>
      </div>
      {msg && <p className="small warn-text">{msg}</p>}
      {chips.length > 0 && (
        <div className="chips">
          {chips.map((c) => (
            <button key={c.key} type="button" className="chip chip--hidden" onClick={c.remove} aria-label={`Voltar a mostrar ${c.label}`}>
              <s>{c.label}</s> <span aria-hidden="true">×</span>
            </button>
          ))}
        </div>
      )}
    </>
  );
}
