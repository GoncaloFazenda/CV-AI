type Expenses = {
  spending: number[];
  rents: number[];
  levy?: string;
  fixedLevy?: number;
  rate?: number;
};

// Forecast for one adult renting the whole home. The utility estimate varies with its size.
// The order matches the itemised bill in the vacancy details.
export function monthlyCosts(city: Expenses, size: number) {
  const [groceries, travel, oneBed, twoBed, telecom, health, extra] = city.spending;
  const rent = city.rents[size];
  const utilities = size === 0 ? oneBed : twoBed;
  const amounts = [rent, groceries, travel, utilities, telecom, health, extra];
  if (city.levy) amounts.push(city.fixedLevy ?? (rent ?? NaN) * (city.rate ?? NaN));
  const bills = amounts.map((value) => {
    if (value === undefined || !Number.isFinite(value)) throw new Error('Orçamento incompleto.');
    return Math.round(value);
  });
  const total = bills.reduce((sum, value) => sum + value, 0);
  return { bills, total };
}
