import { useSession } from "@/auth/SessionProvider";
import { useI18n } from "@/i18n/I18nProvider";

/** A small note that this is the preview, with the sign-in hint while signed out. */
export function DemoBanner() {
  const { session } = useSession();
  const { locale } = useI18n();
  const el = locale === "el";
  return (
    <div className="pointer-events-none fixed right-3 top-3 z-50 max-w-xs rounded-xl bg-volt px-3 py-2 text-xs font-medium text-night shadow-lg lg:top-auto lg:bottom-4">
      <p className="font-bold">{el ? "Προεπισκόπηση με δείγμα δεδομένων" : "Preview with sample data"}</p>
      <p>
        {session
          ? el
            ? "Οι ενέργειες λειτουργούν, αλλά τίποτα δεν αποθηκεύεται."
            : "Actions work, but nothing is saved."
          : el
            ? "Οποιοδήποτε email και κωδικός, μετά οποιοιδήποτε 6 αριθμοί."
            : "Any email and password, then any 6 digits."}
      </p>
    </div>
  );
}
