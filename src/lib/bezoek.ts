import { supabase } from '@/integrations/supabase/client';
import { leesBron } from '@/lib/herkomst';

let geteld = false;

/**
 * Telt één keer per geladen pagina dat iemand zonder sessie het inlogscherm ziet, voor de
 * trechter in Admin. Stuurt alleen de bron mee en bewaart niets op het toestel.
 */
export const telBezoek = async () => {
  if (geteld || !import.meta.env.PROD) return;
  geteld = true;
  const { error } = await supabase.rpc('tel_bezoek', { _bron: leesBron() });
  if (error) console.warn('Bezoek tellen mislukt:', error);
};
