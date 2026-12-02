export function generateReferenceId(
  serviceCode: 'RF' | 'NC' | 'PP',
  city?: string,
  seq: number = Math.floor(Math.random() * 899999) + 100000
): string {
  const prefix = 'AZR';
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const dateStr = `${yyyy}${mm}${dd}`;

  const seqStr = String(seq).padStart(6, '0');

  return `${prefix}-${serviceCode}-${dateStr}-${seqStr}`;
}
