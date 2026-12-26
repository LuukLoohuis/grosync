import { beforeEach, describe, expect, it, vi } from 'vitest';

// Node 25 zet een eigen, lege localStorage neer; een map volstaat hier.
const opslag = new Map<string, string>();
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    getItem: (sleutel: string) => opslag.get(sleutel) ?? null,
    setItem: (sleutel: string, waarde: string) => void opslag.set(sleutel, waarde),
  },
});

const laadTaal = async (adres: string) => {
  vi.resetModules();
  window.history.replaceState(null, '', adres);
  return (await import('./i18n')).taal();
};

describe('taal', () => {
  beforeEach(() => {
    opslag.clear();
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('nl-NL');
  });

  it('is Engels via de Engelse TikTok-link, ook bij een volgend bezoek', async () => {
    expect(await laadTaal('/?bron=tiktok-en')).toBe('en');
    expect(await laadTaal('/')).toBe('en');
  });

  it('volgt bij andere links de browser', async () => {
    expect(await laadTaal('/?bron=tiktok')).toBe('nl');
  });

  it('is Engels als de browser niet Nederlands is', async () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('pl-PL');
    expect(await laadTaal('/')).toBe('en');
  });

  it('laat een eigen keuze voor Nederlands staan', async () => {
    opslag.set('couplecart-taal', 'nl');
    expect(await laadTaal('/?bron=tiktok-en')).toBe('nl');
  });
});
