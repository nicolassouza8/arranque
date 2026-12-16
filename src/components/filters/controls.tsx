import { useEffect, useState, type ReactNode } from 'react';
import type { Range } from '../../domain/types';

/** Seção recolhível do painel de filtros. */
export function Section({ title, children, open = true, badge }: { title: string; children: ReactNode; open?: boolean; badge?: number }) {
  return (
    <details className="fsec" open={open}>
      <summary>
        {title}
        {!!badge && <span className="fsec__badge">{badge}</span>}
      </summary>
      <div className="fsec__body">{children}</div>
    </details>
  );
}

export function GroupTitle({ children }: { children: ReactNode }) {
  return <p className="fgroup">{children}</p>;
}

const fmt = new Intl.NumberFormat('pt-BR');

/**
 * Par de campos mínimo/máximo. Só aplica ao sair do campo ou apertar Enter,
 * pra não refazer a busca a cada tecla.
 */
export function RangeInputs({
  value,
  onChange,
  unit,
  placeholders = ['Mínimo', 'Máximo'],
  step,
  idPrefix,
}: {
  value?: Range;
  onChange: (r?: Range) => void;
  unit?: string;
  placeholders?: [string, string];
  step?: number;
  idPrefix: string;
}) {
  const [min, setMin] = useState(value?.min?.toString() ?? '');
  const [max, setMax] = useState(value?.max?.toString() ?? '');
  useEffect(() => {
    setMin(value?.min?.toString() ?? '');
    setMax(value?.max?.toString() ?? '');
  }, [value?.min, value?.max]);

  const commit = () => {
    const parse = (s: string) => (s.trim() === '' ? undefined : Number(s.replace(/\./g, '').replace(',', '.')));
    let a = parse(min);
    let b = parse(max);
    if (a !== undefined && b !== undefined && a > b) [a, b] = [b, a];
    if (a === value?.min && b === value?.max) return;
    onChange(a === undefined && b === undefined ? undefined : { min: a, max: b });
  };
  const props = {
    type: 'number',
    inputMode: 'decimal' as const,
    step,
    onBlur: commit,
    onKeyDown: (e: React.KeyboardEvent) => e.key === 'Enter' && commit(),
  };
  return (
    <div className="range">
      <label>
        <span className="sr">{placeholders[0]}</span>
        <input id={`${idPrefix}-min`} {...props} value={min} onChange={(e) => setMin(e.target.value)} placeholder={placeholders[0]} />
        {unit && <span className="range__unit">{unit}</span>}
      </label>
      <label>
        <span className="sr">{placeholders[1]}</span>
        <input id={`${idPrefix}-max`} {...props} value={max} onChange={(e) => setMax(e.target.value)} placeholder={placeholders[1]} />
        {unit && <span className="range__unit">{unit}</span>}
      </label>
    </div>
  );
}

export const formatRange = (r: Range, f: (n: number) => string = (n) => fmt.format(n)) =>
  r.min !== undefined && r.max !== undefined
    ? r.min === r.max
      ? f(r.min)
      : `${f(r.min)} – ${f(r.max)}`
    : r.min !== undefined
      ? `a partir de ${f(r.min)}`
      : `até ${f(r.max!)}`;

/** Lista de checkboxes com contagem, igual aos classificados grandes. */
export function CheckList<T extends string>({
  options,
  selected = [],
  counts,
  onChange,
}: {
  options: { value: T; label: string }[];
  selected?: T[];
  counts: Partial<Record<T, number>>;
  onChange: (v: T[]) => void;
}) {
  return (
    <div className="checklist">
      {options.map((o) => {
        const checked = selected.includes(o.value);
        const n = counts[o.value] ?? 0;
        return (
          <label key={o.value} className={`check ${!n && !checked ? 'check--empty' : ''}`}>
            <input
              type="checkbox"
              checked={checked}
              disabled={!n && !checked}
              onChange={() => onChange(checked ? selected.filter((x) => x !== o.value) : [...selected, o.value])}
            />
            <span>{o.label}</span>
            <span className="count">({n})</span>
          </label>
        );
      })}
    </div>
  );
}
