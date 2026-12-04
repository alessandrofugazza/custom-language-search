export interface Region {
  name: string;
  code: string;
}

export const DEFAULT_REGIONS: Region[] = [
  { name: 'Italy', code: 'it' },
  { name: 'Portugal', code: 'pt' },
];

export class InvalidRegionsError extends Error {}

export function validateRegions(regions: Region[]): string | null {
  if (regions.length === 0) return 'Add at least one region.';
  const codes = new Set<string>();
  for (const region of regions) {
    if (!region.name.trim()) return 'Every region needs a name.';
    const code = region.code.trim().toLowerCase();
    if (!/^[a-z]{2}$/.test(code)) {
      return 'Region codes must contain exactly two letters.';
    }
    if (codes.has(code)) return 'Each region must have a unique code.';
    codes.add(code);
  }
  return null;
}

export function normalizeRegions(regions: Region[]): Region[] {
  return regions.map(({ name, code }) => ({
    name: name.trim(),
    code: code.trim().toLowerCase(),
  }));
}

export function searchUrl(query: string, regionCode: string): string {
  const url = new URL('https://www.google.com/search');
  url.searchParams.set('q', query);
  url.searchParams.set('gl', regionCode);
  return url.toString();
}

export async function loadRegions(): Promise<Region[]> {
  const { regions } = await chrome.storage.sync.get('regions');
  if (regions === undefined) return DEFAULT_REGIONS.map((region) => ({ ...region }));
  if (
    !Array.isArray(regions) ||
    !regions.every(
      (region: unknown) =>
        typeof region === 'object' &&
        region !== null &&
        'name' in region &&
        typeof region.name === 'string' &&
        'code' in region &&
        typeof region.code === 'string',
    ) ||
    validateRegions(regions)
  ) {
    throw new InvalidRegionsError('Saved regions are invalid. Restore the defaults in extension settings.');
  }
  return normalizeRegions(regions);
}
