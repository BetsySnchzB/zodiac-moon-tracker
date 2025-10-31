export function moonEmoji(phase) {
  const p = (phase || '').toLowerCase();
  if (p.includes('new')) return '🌑';
  if (p.includes('waxing crescent')) return '🌒';
  if (p.includes('first')) return '🌓';
  if (p.includes('waxing gibbous')) return '🌔';
  if (p.includes('full')) return '🌕';
  if (p.includes('waning gibbous')) return '🌖';
  if (p.includes('last') || p.includes('third')) return '🌗';
  if (p.includes('waning crescent')) return '🌘';
  // Fallback
  return '🌙';
}
