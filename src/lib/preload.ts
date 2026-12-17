// Only skip speculative work. A requested resource must always load.
export function canPreload() {
  const connection = (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }
  ).connection;
  return !connection?.saveData && !connection?.effectiveType?.endsWith('2g');
}
