import { useState } from 'react';
import { IPVA_RULES_UPDATED } from '../data/ipvaRules';
import { ipvaStatus } from '../services/ipva';

/**
 * Tag "Não paga IPVA" dentro do anúncio, quando o carro já tem idade de fabricação
 * suficiente no estado onde está. Para carros perto de ficar isentos, mostra um aviso discreto.
 */
export function IpvaTag({ manufactureYear, state }: { manufactureYear: number; state: string }) {
  const [open, setOpen] = useState(false);
  const s = ipvaStatus(manufactureYear, state);
  const yearsLeft = s.exemptFromYear - new Date().getFullYear();

  if (!s.exempt) {
    if (yearsLeft > 2) return null;
    return (
      <p className="ipva-soon">
        Fica isento de IPVA em {s.exemptFromYear} ({s.state}: {s.thresholdYears} anos de fabricação)
      </p>
    );
  }

  const rule =
    s.basis === 'estadual'
      ? `Em ${s.state}, carros com ${s.thresholdYears} anos ou mais de fabricação não pagam IPVA (lei estadual).`
      : `Carros com 20 anos ou mais de fabricação não pagam IPVA em todo o Brasil (Constituição, EC 137/2025).`;

  return (
    <div className="ipva">
      <button type="button" className="ipva__tag" aria-expanded={open} onClick={() => setOpen(!open)}>
        <svg viewBox="0 0 20 20" aria-hidden="true">
          <path d="M10 2 3 5v5c0 4 3 7 7 8 4-1 7-4 7-8V5l-7-3Z" fill="currentColor" opacity=".18" />
          <path d="m6.5 10 2.5 2.5 4.5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Não paga mais IPVA
        <span className="ipva__more">{open ? 'menos' : 'por quê?'}</span>
      </button>
      {open && (
        <div className="ipva__detail">
          <p>
            Fabricado em {manufactureYear}: {s.ageYears} anos. {rule}
          </p>
          <p className="muted small">
            Licenciamento anual e taxas do Detran continuam valendo. Estimativa pelo ano de fabricação e estado do anúncio
            (regras de {IPVA_RULES_UPDATED}); confirme na Sefaz do seu estado.
          </p>
        </div>
      )}
    </div>
  );
}
