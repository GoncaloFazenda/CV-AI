const dayFormat = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Lisbon',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});
const hourFormat = new Intl.DateTimeFormat('pt-PT', {
  timeZone: 'Europe/Lisbon',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});
export const dateFormat = new Intl.DateTimeFormat('pt-PT', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});
export const dayOf = (at: number | string) => dayFormat.format(new Date(at));
export const localHour = (at: string) => (at.length === 10 ? '' : hourFormat.format(new Date(at)));
export function dayHeading(date: string, now = Date.now()) {
  const today = dayOf(now);
  if (date === today) return 'Hoje';
  if (Date.parse(today) - Date.parse(date) === 86_400_000) return 'Ontem';
  return dateFormat.format(new Date(date));
}
