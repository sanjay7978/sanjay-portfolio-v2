/** True when `next` differs from `previous` by exactly one replaced, inserted or deleted character. */
export function isSingleCharEdit(previous: string, next: string): boolean {
  const a = Array.from(previous);
  const b = Array.from(next);
  if (a.length === b.length) {
    let differences = 0;
    for (let i = 0; i < a.length; i++) if (a[i] !== b[i] && ++differences > 1) return false;
    return differences === 1;
  }
  const [shorter, longer] = a.length < b.length ? [a, b] : [b, a];
  if (longer.length - shorter.length !== 1) return false;
  let i = 0;
  while (i < shorter.length && shorter[i] === longer[i]) i++;
  for (let j = i; j < shorter.length; j++) if (shorter[j] !== longer[j + 1]) return false;
  return true;
}
