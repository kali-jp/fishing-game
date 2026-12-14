/** The fishing day, from first light to the hour the boathouse closes. */

export const DAY_START = 5 * 60 + 40;
export const DUSK = 20 * 60 + 20;
/** Real seconds that pass for one minute on the river. */
export const MINUTE_SECONDS = 0.3;

export function clockLabel(minute) {
  const wrapped = ((Math.floor(minute) % (24 * 60)) + 24 * 60) % (24 * 60);
  const hour = Math.floor(wrapped / 60);
  const mins = wrapped % 60;
  return `${hour}:${String(mins).padStart(2, '0')}`;
}

export function dayPart(minute) {
  const hour = minute / 60;
  if (hour < 7) return 'Dawn';
  if (hour < 11) return 'Morning';
  if (hour < 15) return 'Afternoon';
  if (hour < 18) return 'Evening';
  return 'Dusk';
}

export function hourIn(ranges, hour) {
  for (let i = 0; i < ranges.length; i += 1) {
    if (hour >= ranges[i][0] && hour < ranges[i][1]) return true;
  }
  return false;
}
