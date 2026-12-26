export function nextRun(now, weekly) {
  const date = new Date(now);
  if (weekly) date.setUTCDate(date.getUTCDate() + ((8 - date.getUTCDay()) % 7));
  date.setUTCHours(weekly ? 2 : 6, weekly ? 17 : 43, 0, 0);
  if (+date <= now) date.setUTCDate(date.getUTCDate() + (weekly ? 7 : 1));
  return date;
}
