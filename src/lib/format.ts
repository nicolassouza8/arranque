const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const int = new Intl.NumberFormat('pt-BR');

export const formatPrice = (v: number) => brl.format(v);
export const formatKm = (v: number) => `${int.format(v)} km`;
export const formatPercent = (v: number) => `${Math.round(v * 100)}%`;
