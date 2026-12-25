import { ShoppingCart, Trash2 } from 'lucide-react';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { t } from '@/lib/i18n';

interface LeegmaakSheetProps {
  open: boolean;
  onClose: () => void;
  teHalen: number;
  inKar: number;
  onOpruimen: () => void;
  onAlles: () => void;
}

const KEUS = 'flex min-h-16 w-full items-center gap-3 rounded-[14px] border-[1.5px] border-border-strong bg-card px-3.5 py-2.5 text-left transition-colors duration-150 ease-smooth hover:bg-muted/60 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring';

/** Eerst kiezen wat er weg mag, zodat je niet per ongeluk kwijtraakt wat je nog moet halen. */
const LeegmaakSheet = ({ open, onClose, teHalen, inKar, onOpruimen, onAlles }: LeegmaakSheetProps) => (
  <Sheet open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
    <SheetContent side="bottom" className="mx-auto max-w-lg rounded-t-[20px] pb-[max(1rem,env(safe-area-inset-bottom))]">
      <SheetHeader className="pr-10 text-left">
        <SheetTitle className="font-display text-xl">{t("Wat mag er weg?")}</SheetTitle>
        <SheetDescription>{t("Dit geldt voor iedereen op deze lijst.")}</SheetDescription>
      </SheetHeader>

      <div className="mt-4 space-y-2">
        {inKar > 0 && (
          <button type="button" className={KEUS} onClick={() => { onClose(); onOpruimen(); }}>
            <ShoppingCart className="h-5 w-5 shrink-0 text-primary" />
            <span className="min-w-0 flex-1">
              <span className="block text-[0.9375rem] font-semibold text-foreground">{t("Alleen wat in de kar ligt")}</span>
              <span className="block text-[0.8125rem] text-muted-foreground">
                {teHalen > 0 ? t("{0} weg · {1} te halen blijft staan", [inKar, teHalen]) : t("{0} weg", [inKar])}
              </span>
            </span>
          </button>
        )}
        {teHalen > 0 && (
          <button type="button" className={KEUS} onClick={() => { onClose(); onAlles(); }}>
            <Trash2 className="h-5 w-5 shrink-0 text-destructive" />
            <span className="min-w-0 flex-1">
              <span className="block text-[0.9375rem] font-semibold text-destructive">{t("De hele lijst")}</span>
              <span className="block text-[0.8125rem] text-muted-foreground">
                {t("{0} weg, ook wat je nog moet halen", [teHalen + inKar])}
              </span>
            </span>
          </button>
        )}
      </div>

      <Button variant="ghost" className="mt-2 min-h-12 w-full" onClick={onClose}>{t("Annuleren")}</Button>
    </SheetContent>
  </Sheet>
);

export default LeegmaakSheet;
