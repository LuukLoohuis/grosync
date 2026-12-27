import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const rpc = vi.hoisted(() => vi.fn().mockResolvedValue({ error: null }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc } }));

describe('telBezoek', () => {
  beforeEach(() => {
    vi.resetModules();
    rpc.mockClear();
    window.history.replaceState(null, '', '/?bron=tiktok#/auth');
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    window.history.replaceState(null, '', '/');
  });

  it('telt één keer per geladen pagina, met de bron', async () => {
    vi.stubEnv('PROD', true);
    const { telBezoek } = await import('./bezoek');
    await telBezoek();
    await telBezoek();
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(rpc).toHaveBeenCalledWith('tel_bezoek', { _bron: 'tiktok' });
  });

  it('telt elke tik op de startknop en elke mislukte start', async () => {
    vi.stubEnv('PROD', true);
    const { telStart } = await import('./bezoek');
    await telStart('tik');
    await telStart('mislukt');
    expect(rpc.mock.calls).toEqual([
      ['tel_bezoek', { _bron: 'tiktok', _wat: 'tik' }],
      ['tel_bezoek', { _bron: 'tiktok', _wat: 'mislukt' }],
    ]);
  });

  it('telt niet tijdens ontwikkelen', async () => {
    vi.stubEnv('PROD', false);
    const { telBezoek } = await import('./bezoek');
    await telBezoek();
    expect(rpc).not.toHaveBeenCalled();
  });
});
