type OfferPay = {
  pay?: string | null;
  payNote?: string | null;
};

const periods: Readonly<Record<string, string>> = { mês: 'mensal', ano: 'anual', h: 'por hora' };
const cadence = /\/(ano|mês|h)$/i;
const qualifier = /\s+(brutos?|líquidos?|de base)$/i;

// Card and sheet display the same published figure. No currency conversion,
// annualisation or assumption about gross/net status belongs here.
export function payment(offer: OfferPay) {
  const raw = offer.pay?.trim();
  if (!raw || !/\d/.test(raw)) return null;
  const unit = raw.match(cadence)?.[1]?.toLowerCase();
  const base = raw.replace(cadence, '');
  const kind = base.match(qualifier)?.[1]?.replace(/s$/, '');
  const amount = base.replace(qualifier, '');
  const period = unit && periods[unit];
  const name = [unit === 'h' ? 'Valor' : 'Salário', kind, period].filter(Boolean).join(' ');
  const note = offer.payNote || (period ? '' : 'Período por confirmar');
  return { amount, name, note };
}
