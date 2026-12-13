import type { CSSProperties } from 'react';
import { Check, Loader2, RotateCw, UserPlus } from 'lucide-react';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { PlusMerk } from '@/components/PlusMerk';
import { PLUS_GROEPEN } from '@/lib/plusPerks';
import { t } from '@/lib/i18n';

const VONKEN = [0, 45, 90, 135, 180, 225, 270, 315];

/** Terug van Stripe met een betaling: een echt welkom in plaats van een toast, met wat er nu openstaat. */
interface PlusWelkomProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Staat Plus al aan? 'traag' als Stripe het na een halve minuut nog niet gemeld heeft. */
  status: 'klaar' | 'wacht' | 'traag';
  onOpnieuw: () => void;
  /** Alleen voor wie Plus nam om iemand uit te nodigen: dan is dat de volgende stap. */
  onUitnodigen?: () => void;
}

const PlusWelkom = ({ open, onOpenChange, status, onOpnieuw, onUitnodigen }: PlusWelkomProps) => (
  <Sheet open={open} onOpenChange={onOpenChange}>
    <SheetContent side="bottom" className="mx-auto max-h-[85vh] [@supports(height:100dvh)]:max-h-[85dvh] max-w-lg overflow-y-auto rounded-t-[20px]">
      <SheetHeader className="items-center pt-2 text-center">
        <span aria-hidden="true" className="relative mb-3 flex h-14 w-14 items-center justify-center">
          {open && VONKEN.map((hoek, i) => (
            <span
              key={hoek}
              className={`absolute left-1/2 top-1/2 -ml-1 -mt-1 h-2 w-2 rounded-full animate-feest-vonk [animation-delay:180ms] opacity-0 ${i % 2 ? 'bg-accent' : 'bg-primary'}`}
              style={{ '--hoek': `${hoek}deg` } as CSSProperties}
            />
          ))}
          <PlusMerk maat="lg" className="animate-feest-pop" />
        </span>
        <SheetTitle className="font-display text-2xl">{t('Welkom bij Plus')}</SheetTitle>
        <SheetDescription className="max-w-[30ch]">
          {onUitnodigen
            ? t('Nog één stap: haal je partner erbij. Meedoen is gratis.')
            : status === 'klaar'
              ? t('Alles staat voor je open. Fijn dat je CoupleCart steunt.')
              : t('Je betaling is gelukt. We zetten alles voor je klaar.')}
        </SheetDescription>
      </SheetHeader>

      <ul className="mt-6 space-y-2.5 rounded-[16px] border border-border bg-card p-4 shadow-flat">
        {PLUS_GROEPEN.flatMap(({ perks }) => perks).map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-start gap-2.5 text-[0.9375rem] leading-snug text-foreground">
            <Icon className="mt-0.5 h-4 w-4 shrink-0 text-accent-ink" strokeWidth={2} aria-hidden="true" />
            <span className="flex-1">{text}</span>
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" strokeWidth={2.4} aria-hidden="true" />
          </li>
        ))}
      </ul>

      <p role="status" className="mt-3 text-center text-xs text-muted-foreground">
        {status === 'wacht' && t('Het kan een paar tellen duren voor alles bij je staat.')}
        {status === 'traag' && t('Plus staat nog niet aan. Je betaling is gelukt, dus je hoeft niet opnieuw te betalen. Kijk zo nog eens.')}
      </p>

      {status === 'traag' && (
        <Button variant="outline" className="mt-3 min-h-11 w-full gap-2" onClick={onOpnieuw}>
          <RotateCw className="h-4 w-4" /> {t('Opnieuw kijken')}
        </Button>
      )}

      {onUitnodigen ? (
        <>
          <Button className="mt-4 min-h-[52px] w-full gap-2 text-base" onClick={onUitnodigen} disabled={status !== 'klaar'}>
            {status === 'wacht' ? <Loader2 className="h-5 w-5 animate-spin" /> : <UserPlus className="h-5 w-5" />}
            {t('Nodig je partner uit')}
          </Button>
          <Button variant="ghost" className="mt-1 min-h-11 w-full" onClick={() => onOpenChange(false)}>
            {t('Later')}
          </Button>
        </>
      ) : (
        <Button className="mt-4 min-h-[52px] w-full text-base" onClick={() => onOpenChange(false)}>
          {t('Aan de slag')}
        </Button>
      )}
    </SheetContent>
  </Sheet>
);

export default PlusWelkom;
