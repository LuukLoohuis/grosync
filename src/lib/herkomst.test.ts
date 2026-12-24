import { describe, expect, it } from 'vitest';
import { leesBron } from './herkomst';

describe('leesBron', () => {
  it('leest de bron uit de link, in kleine letters', () => {
    expect(leesBron('?bron=TikTok')).toBe('tiktok');
    expect(leesBron('?x=1&bron=tiktok-kast')).toBe('tiktok-kast');
  });

  it('geeft niets terug zonder bruikbare bron', () => {
    expect(leesBron('')).toBe(undefined);
    expect(leesBron('?bron=')).toBe(undefined);
    expect(leesBron('?bron=<script>')).toBe(undefined);
    expect(leesBron(`?bron=${'a'.repeat(31)}`)).toBe(undefined);
  });
});
