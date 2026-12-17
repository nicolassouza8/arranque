import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AppliedFilters } from '../components/filters/AppliedFilters';
import { FilterPanel } from '../components/filters/FilterPanel';
import { ListingCard } from '../components/ListingCard';
import { SORT_LABEL } from '../domain/labels';
import type { ListingFilters, SearchResult, SortKey } from '../domain/types';
import { filtersFromParams, filtersToParams, loadExclusions, saveExclusions } from '../lib/filterParams';
import { listingRepository, specProvider } from '../services/container';
import { modelKey } from '../services/listings/filters';

export function HomePage() {
  const [params, setParams] = useSearchParams();
  // Exclusões ("não quero ver") valem sempre: se a URL não traz, usa as salvas neste navegador.
  const filters = useMemo(() => {
    const f = filtersFromParams(params);
    return params.has('sem_marca') || params.has('sem_modelo') ? f : { ...f, ...loadExclusions() };
  }, [params]);
  const [result, setResult] = useState<SearchResult | null>(null);
  const [knownModels, setKnownModels] = useState<{ brand: string; model: string }[]>([]);
  const [text, setText] = useState(filters.text ?? '');
  const [panelOpen, setPanelOpen] = useState(false);

  useEffect(() => {
    specProvider.listAllModels().then(setKnownModels);
  }, []);

  useEffect(() => setText(filters.text ?? ''), [filters.text]);

  // Com o painel de filtros aberto no celular, a página de trás fica travada
  // (inclusive no iOS) e volta exatamente pro mesmo ponto ao fechar.
  useEffect(() => {
    if (!panelOpen) return;
    const y = window.scrollY;
    const st = document.body.style;
    Object.assign(st, { position: 'fixed', top: `-${y}px`, left: '0', right: '0', width: '100%' });
    return () => {
      Object.assign(st, { position: '', top: '', left: '', right: '', width: '' });
      window.scrollTo(0, y);
    };
  }, [panelOpen]);

  useEffect(() => {
    listingRepository.search(filters).then(setResult);
  }, [filters]);

  // modelos que aparecem nos anúncios também entram no autocompletar de "não quero ver"
  const allKnown = useMemo(() => {
    const map = new Map(knownModels.map((k) => [modelKey(k.brand, k.model), k]));
    for (const k of Object.keys(result?.facets.models ?? {})) {
      const [brand, model] = k.split('|');
      map.set(k, { brand, model });
    }
    return [...map.values()];
  }, [knownModels, result]);

  const update = (patch: Partial<ListingFilters>) => {
    const next = { ...filters, ...patch };
    if ('excludeBrands' in patch || 'excludeModels' in patch) {
      saveExclusions({ excludeBrands: next.excludeBrands ?? [], excludeModels: next.excludeModels ?? [] });
    }
    setParams(filtersToParams(next), { replace: true });
  };

  // "Limpar filtros" mantém as exclusões: elas são preferência do usuário, não filtro da busca atual.
  const clear = () => {
    setText('');
    setParams(filtersToParams({ excludeBrands: filters.excludeBrands, excludeModels: filters.excludeModels, sort: filters.sort }), { replace: true });
  };

  const activeCount = [...params.keys()].filter((k) => !['ordem', 'sem_marca', 'sem_modelo'].includes(k)).length;

  return (
    <>
      <section className="hero">
        <div className="container">
          <h1>Seu próximo carro está a uma partida de distância</h1>
          <p>Anúncios com ficha técnica conferida, câmbio checado por foto e IPVA às claras.</p>
          <form
            className="search"
            onSubmit={(e) => {
              e.preventDefault();
              update({ text: text.trim() || undefined });
            }}
          >
            <input id="q" value={text} onChange={(e) => setText(e.target.value)} placeholder="Busque por marca, modelo ou cidade" aria-label="Buscar" />
            <button className="btn btn--primary">Buscar</button>
          </form>
        </div>
      </section>

      <div className="container results">
        <aside className={`filters ${panelOpen ? 'filters--open' : ''}`} aria-label="Filtros">
          <div className="filters__head">
            <h2>Filtros</h2>
            <button type="button" className="filters__close" onClick={() => setPanelOpen(false)} aria-label="Fechar filtros">
              ×
            </button>
          </div>
          {result && <FilterPanel filters={filters} facets={result.facets} update={update} knownModels={allKnown} />}
          <div className="filters__foot">
            <button type="button" className="btn btn--primary btn--block" onClick={() => setPanelOpen(false)}>
              Ver {result?.total ?? 0} {result?.total === 1 ? 'carro' : 'carros'}
            </button>
          </div>
        </aside>

        <section className="grid-wrap">
          <div className="results__bar">
            <p className="results__count">
              {result ? `${result.total} ${result.total === 1 ? 'carro encontrado' : 'carros encontrados'}` : 'Carregando…'}
            </p>
            <button type="button" className="btn btn--ghost btn--sm filters-toggle" onClick={() => setPanelOpen(true)}>
              Filtros{activeCount ? ` (${activeCount})` : ''}
            </button>
            <label className="sort">
              <span>Ordenar por</span>
              <select id="ordem" value={filters.sort ?? 'recentes'} onChange={(e) => update({ sort: e.target.value as SortKey })}>
                {(Object.keys(SORT_LABEL) as SortKey[]).map((k) => (
                  <option key={k} value={k}>
                    {SORT_LABEL[k]}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <AppliedFilters filters={filters} update={update} onClear={clear} />

          <div className="grid">
            {result?.items.map((l) => (
              <ListingCard
                key={l.id}
                listing={l}
                onHideModel={() =>
                  update({ excludeModels: [...new Set([...(filters.excludeModels ?? []), modelKey(l.brand, l.model)])] })
                }
                onHideBrand={() =>
                  update({
                    excludeBrands: [...new Set([...(filters.excludeBrands ?? []), l.brand])],
                    brands: filters.brands?.filter((b) => b !== l.brand),
                  })
                }
              />
            ))}
          </div>
          {result?.total === 0 && (
            <div className="empty">
              <p>Nenhum carro com esses filtros.</p>
              {activeCount > 0 && (
                <button type="button" className="btn btn--ghost btn--sm" onClick={clear}>
                  Limpar filtros
                </button>
              )}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
