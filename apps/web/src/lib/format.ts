const tz = 'Asia/Kolkata';
const num = (locale: string) => (locale === 'hi' ? 'hi-IN' : 'en-IN');

export const formatDate = (iso: string, locale: string) =>
  new Intl.DateTimeFormat(num(locale), { timeZone: tz, day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(iso));

export const formatDateTime = (iso: string, locale: string) =>
  new Intl.DateTimeFormat(num(locale), { timeZone: tz, dateStyle: 'medium', timeStyle: 'short' }).format(new Date(iso));

export const formatNumber = (n: number, locale: string) => new Intl.NumberFormat(num(locale)).format(n);
