import { Link2 } from 'lucide-react';
import { CheckCircle } from '@/components/CheckOff';
import { productIcoon } from '@/lib/productIcoon';
import { tintOf } from '@/lib/recipeCategories';
import { t } from '@/lib/i18n';

const INGREDIENTEN = [
  { naam: 'Penne', hoeveel: '250 g' },
  { naam: 'Courgette', hoeveel: '1' },
  { naam: 'Basilicum', hoeveel: '20 g' },
  { naam: 'Parmezaanse kaas', hoeveel: '50 g' },
];

/** Wat de TikTok-video's beloven, in het klein: uit een receptlink vallen de boodschappen op de lijst. */
const ReceptVoorbeeld = ({ className = '' }: { className?: string }) => (
  <div className={`overflow-hidden rounded-[14px] border border-border bg-card text-left ${className}`}>
    <div className={`px-3.5 py-3 ${tintOf('groen')}`}>
      <p className="font-display text-[1.0625rem] font-bold leading-tight tracking-[-0.01em]">{t('Pasta pesto met courgette')}</p>
      <p className="mt-1 flex items-center gap-1.5 text-xs">
        <Link2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        {t('Uit een TikTok-link')}
      </p>
    </div>
    <p className="px-3.5 pt-2.5 text-xs text-muted-foreground">{t('Op je lijst')}</p>
    <ul className="px-3.5 pb-2">
      {INGREDIENTEN.map(({ naam, hoeveel }, i) => (
        <li
          key={naam}
          className="flex min-h-10 items-center gap-2.5 motion-safe:animate-rij-in"
          style={{ animationDelay: `${500 + i * 180}ms`, animationFillMode: 'backwards' }}
        >
          <span aria-hidden="true" className="flex shrink-0"><CheckCircle on={false} /></span>
          <span aria-hidden="true" className="text-xl leading-none">{productIcoon(naam)}</span>
          <span className="flex-1 text-[0.9375rem] font-medium text-foreground">{t(naam)}</span>
          <span className="text-sm tabular-nums text-muted-foreground">{hoeveel}</span>
        </li>
      ))}
    </ul>
  </div>
);

export default ReceptVoorbeeld;
