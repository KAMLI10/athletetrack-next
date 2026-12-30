export function ageFrom(birth?: Date | string | null) {
  if (!birth) return null;
  const b = new Date(birth), now = new Date();
  const passed = now.getUTCMonth() > b.getUTCMonth() || (now.getUTCMonth() === b.getUTCMonth() && now.getUTCDate() >= b.getUTCDate());
  return now.getUTCFullYear() - b.getUTCFullYear() - (passed ? 0 : 1);
}
