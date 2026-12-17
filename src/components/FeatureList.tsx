import { groupFeatures } from '../data/features';
import type { CatalogVersion } from '../domain/types';

/** Itens de série da versão, agrupados por categoria (referência de fábrica). */
export function FeatureList({ reference, hasVersion }: { reference?: CatalogVersion; hasVersion: boolean }) {
  if (!hasVersion) {
    return <p className="muted">Disponível quando a versão do anúncio está no catálogo de referência.</p>;
  }
  if (!reference) return <p className="muted">Carregando…</p>;

  const groups = groupFeatures(reference.features ?? []);
  const total = groups.reduce((n, g) => n + g.items.length, 0);

  return (
    <>
      <p className="features__sub">
        {total
          ? `${total} ${total === 1 ? 'item' : 'itens'} de fábrica da versão ${reference.version}`
          : `A versão ${reference.version} não traz itens de conforto ou segurança de série.`}
      </p>
      {groups.map((g) => (
        <div key={g.category} className="features__group">
          <h3>{g.label}</h3>
          <ul className="features__list">
            {g.items.map((item) => (
              <li key={item}>
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path d="m5 10.5 3 3 7-7" />
                </svg>
                {item}
              </li>
            ))}
          </ul>
        </div>
      ))}
      <p className="muted small features__note">
        Equipamentos de série da versão segundo o catálogo (dados de exemplo). Acessórios instalados depois não aparecem aqui:
        confirme com o vendedor.
      </p>
    </>
  );
}
