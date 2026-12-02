export function dedupeById<T extends Record<string, any>>(items: T[] | undefined | null, idKey = 'id'): T[] {
  if (!items || !Array.isArray(items)) return [];
  const seen = new Map<string, T>();
  for (const it of items) {
    const id = (it && it[idKey]) ? String(it[idKey]) : null;
    if (id) {
      if (!seen.has(id)) seen.set(id, it);
    } else {
      // for items without id, use JSON string as fallback
      const key = JSON.stringify(it);
      if (!seen.has(key)) seen.set(key, it);
    }
  }
  return Array.from(seen.values());
}

export function ensureArray<T>(val: T[] | T | undefined | null): T[] {
  if (!val) return [];
  return Array.isArray(val) ? val : [val];
}

/**
 * Standardized Reference ID Generator based on Aazhyorin PDF Specification:
 * - Refill Booking: AZR-RF-YYYYMMDD-000001 or AZR-CHN-RF-YYYYMMDD-000001
 * - New Connection: AZR-NC-YYYYMMDD-000001 or AZR-CBE-NC-YYYYMMDD-000001
 * - Plastic Pickup: AZR-PP-YYYYMMDD-000001 or AZR-MDU-PP-YYYYMMDD-000001
 */
export function generateReferenceId(
  serviceCode: 'RF' | 'NC' | 'PP',
  city?: string,
  seq: number = Math.floor(Math.random() * 899999) + 100000
): string {
  const prefix = 'AZR';
  let locationCode = '';

  if (city) {
    const c = city.trim().toUpperCase();
    if (c.includes('CHENNAI')) locationCode = 'CHN';
    else if (c.includes('COIMBATORE')) locationCode = 'CBE';
    else if (c.includes('MADURAI')) locationCode = 'MDU';
    else if (c.includes('BANGALORE') || c.includes('BENGALURU')) locationCode = 'BLR';
    else if (c.includes('HYDERABAD')) locationCode = 'HYD';
    else if (c.includes('MUMBAI')) locationCode = 'MUM';
    else if (c.includes('KOCHI') || c.includes('COCHIN')) locationCode = 'COK';
    else if (c.length >= 3) locationCode = c.substring(0, 3);
  }

  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const dateStr = `${yyyy}${mm}${dd}`;

  const seqStr = String(seq).padStart(6, '0');

  if (locationCode) {
    return `${prefix}-${locationCode}-${serviceCode}-${dateStr}-${seqStr}`;
  }
  return `${prefix}-${serviceCode}-${dateStr}-${seqStr}`;
}
