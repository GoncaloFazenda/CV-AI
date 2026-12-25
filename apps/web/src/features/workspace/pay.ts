/** Only separate a suffix present in the published string. Never invent a period or currency. */
export function payParts(text: string) {
  const found = /^(.+?)(?:\s+(brut[oa]s?|líquid[oa]s?))?\s*\/\s*(mês|ano|hora|semana|dia)$/iu.exec(
    text,
  );
  if (!found?.[1] || !found[3]) return { amount: text, caption: 'Salário publicado', suffix: '' };
  const amount = found[1],
    gross = found[2];
  const unit = found[3].toLowerCase();
  const kind = gross?.toLowerCase().startsWith('brut') ? ' bruto' : gross ? ' líquido' : '';
  const base = unit === 'hora' ? 'Valor' : 'Salário';
  return {
    amount: amount.trim(),
    caption: base + kind + ' por ' + unit,
    suffix: (gross ?? '') + '/' + unit,
  };
}
