import { supabase } from '@/integrations/supabase/client';
import { leesBron } from '@/lib/herkomst';

let geteld = false;

const tel = async (_wat?: 'tik' | 'mislukt') => {
  if (!import.meta.env.PROD) return;
  const { error } = await supabase.rpc('tel_bezoek', { _bron: leesBron(), _wat });
  if (error) console.warn('Bezoek tellen mislukt:', error);
};

/**
 * Telt één keer per geladen pagina dat iemand zonder sessie het inlogscherm ziet, voor de
 * trechter in Admin. Stuurt alleen de bron mee en bewaart niets op het toestel.
 */
export const telBezoek = async () => {
  if (geteld || !import.meta.env.PROD) return;
  geteld = true;
  await tel();
};

/** Telt een tik op de startknop, of een start die daarna mislukte. */
export const telStart = (wat: 'tik' | 'mislukt') => tel(wat);
