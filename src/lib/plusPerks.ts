import { Camera, ChefHat, Lightbulb, Link2, Salad, ShoppingBasket, type LucideIcon } from 'lucide-react';
import { t } from '@/lib/i18n';
import { WINKELS_AAN } from '@/lib/nederlandseWinkels';

export interface PlusGroep {
  kop: string;
  perks: { icon: LucideIcon; text: string }[];
}

// In groepjes, zodat je in één blik ziet wat erbij komt in plaats van vijf keer "onbeperkt".
// Eén lijst voor het aanbod, het welkom na betalen en "Jouw Plus".
export const PLUS_GROEPEN: PlusGroep[] = [
  {
    kop: t('Onbeperkt'),
    perks: [
      { icon: Link2, text: t('Recepten ophalen uit een link of video') },
      { icon: Camera, text: t('Je kast scannen met een foto') },
      ...(WINKELS_AAN ? [{ icon: ShoppingBasket, text: t('Prijzen zoeken en vergelijken') }] : []),
    ],
  },
  {
    kop: t('Slimme hulp'),
    perks: [
      ...(WINKELS_AAN ? [{ icon: ChefHat, text: t('Bonuschef: recepten uit de bonus van deze week') }] : []),
      { icon: Lightbulb, text: t('Wat je kunt koken met wat je hebt') },
      { icon: Salad, text: t('Voedingswaarden per recept') },
    ],
  },
];
