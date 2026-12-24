/**
 * Pure stagger-delay helper safe for both Server and Client Components.
 */
export function computeStaggerDelay(
  index: number,
  columns = 3,
  stepMs = 55,
  maxMs = 220,
): number {
  const safeIndex = Math.max(0, Math.floor(index));
  const safeColumns = Math.max(1, Math.floor(columns));
  const raw = (safeIndex % safeColumns) * Math.max(0, stepMs);
  return Math.min(raw, Math.max(0, maxMs));
}
