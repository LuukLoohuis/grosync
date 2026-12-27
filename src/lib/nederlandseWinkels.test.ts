import { describe, expect, it } from 'vitest';
import { winkelsStandaard } from './nederlandseWinkels';

describe('winkelsStandaard', () => {
  it('staat aan voor Nederlandstaligen en voor expats in Nederland', () => {
    expect(winkelsStandaard(null, 'nl', 'Europe/Brussels')).toBe(true);
    expect(winkelsStandaard(null, 'en', 'Europe/Amsterdam')).toBe(true);
  });

  it('staat uit voor Engelstaligen buiten Nederland', () => {
    expect(winkelsStandaard(null, 'en', 'Europe/London')).toBe(false);
  });

  it('laat je eigen keuze winnen', () => {
    expect(winkelsStandaard('uit', 'nl', 'Europe/Amsterdam')).toBe(false);
    expect(winkelsStandaard('aan', 'en', 'Europe/London')).toBe(true);
  });
});
