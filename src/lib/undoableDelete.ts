import { toast } from 'sonner';
import { t } from '@/lib/i18n';

const UNDO_MS = 5000;
// Voor veel boodschappen tegelijk: meer tijd om je te bedenken.
const UNDO_VEEL_MS = 10000;

// Deletes still waiting out their undo window. They run when the page is hidden
// or closed, so a delete is not lost when you leave within that window.
const pending = new Set<() => void>();

const flushPending = () => {
  for (const commit of [...pending]) commit();
};

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', flushPending);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushPending();
  });
}

/**
 * Een toast met "Ongedaan maken" voor iets dat al is gebeurd, zoals afvinken:
 * even lang in beeld als een verwijdering, zodat terugdraaien overal hetzelfde voelt.
 */
export function toastWithUndo(message: string, undo: () => void) {
  toast(message, {
    duration: UNDO_MS,
    action: { label: t("Ongedaan maken"), onClick: undo },
  });
}

interface UndoableDelete {
  message: string;
  remove: () => void;
  restore: () => void;
  commit: () => Promise<void>;
  /**
   * Zet het terug in de database als er al verwijderd is, bijvoorbeeld omdat je
   * telefoon op slot ging. Zonder dit kan terugdraaien alleen vóór die tijd.
   */
  terugzetten?: () => Promise<void>;
  /** Meerdere boodschappen tegelijk weg: langer de tijd en een grotere knop. */
  veel?: boolean;
}

/**
 * Takes something off the screen right away and only deletes it from the
 * database once the "Ongedaan maken" toast has expired.
 */
export function deleteWithUndo({ message, remove, restore, commit, terugzetten, veel = false }: UndoableDelete) {
  const undoMs = veel ? UNDO_VEEL_MS : UNDO_MS;
  let settled = false;
  let gewist: Promise<boolean> | null = null;

  const runCommit = () => {
    if (settled) return;
    settled = true;
    pending.delete(runCommit);
    clearTimeout(timer);
    gewist = commit().then(() => true, (error) => {
      console.error('Delete failed:', error);
      restore();
      toast.error(t("Verwijderen lukte niet. Probeer het opnieuw."));
      return false;
    });
  };

  const zetTerug = async () => {
    if (!gewist || !terugzetten) return;
    restore();
    // Wachten tot het verwijderen klaar is, anders haalt dat de teruggezette regels alsnog weg.
    if (!(await gewist)) return;
    try {
      await terugzetten();
    } catch (error) {
      console.error('Restore failed:', error);
      remove();
      toast.error(t("Terugzetten lukte niet. Voeg het zelf opnieuw toe."));
    }
  };

  remove();
  // runCommit is only ever called after this line, so reading timer inside it is safe.
  const timer = setTimeout(runCommit, undoMs);
  pending.add(runCommit);

  toast(message, {
    duration: undoMs,
    classNames: veel ? { actionButton: 'group-[.toast]:min-h-11!' } : undefined,
    action: {
      label: t("Ongedaan maken"),
      onClick: () => {
        if (settled) { void zetTerug(); return; }
        settled = true;
        pending.delete(runCommit);
        clearTimeout(timer);
        restore();
      },
    },
  });
}
