import { TRANSMISSION_LABEL } from '../domain/labels';
import type { SpecCheckResult, TransmissionCheck } from '../domain/types';

export function SpecCheckBadge({ check }: { check: SpecCheckResult }) {
  if (check.status === 'conferida') return <span className="badge badge--ok">✓ Ficha técnica conferida</span>;
  if (check.status === 'divergente')
    return (
      <span className="badge badge--warn">
        ! {check.divergences.length} {check.divergences.length === 1 ? 'divergência' : 'divergências'} na ficha
      </span>
    );
  // sem ficha completa do anunciante (ou sem referência pra comparar): nenhum selo
  return null;
}

export function TransmissionBadge({ check }: { check: TransmissionCheck }) {
  const label = TRANSMISSION_LABEL[check.declared];
  if (check.status === 'confirmado_por_imagem')
    return <span className="badge badge--ok">✓ {label} (confirmado por foto)</span>;
  if (check.status === 'divergente_imagem')
    return <span className="badge badge--warn">! {label}: foto indica outro câmbio</span>;
  return (
    <span className="badge badge--muted" title={check.disclaimer}>
      {label} · não validado por imagem
    </span>
  );
}
