import type { VenueField } from "@/api/types";
import { Badge } from "@/components/Badge/Badge";
import { SportBadge } from "@/components/SportBadge/SportBadge";
import { useI18n } from "@/i18n/I18nProvider";
import { formatMoney } from "@/lib/format";

export function FieldList({ fields, currency }: { fields: VenueField[]; currency: string }) {
  const { t, locale } = useI18n();
  if (fields.length === 0) return <p className="px-5 py-6 text-sm text-fg-muted">{t("common.none")}</p>;
  return (
    <ul className="divide-y divide-line">
      {fields.map((field) => (
        <li key={field.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3">
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 font-medium">
              {field.name}
              {!field.is_active && <Badge>{t("venues.inactiveField")}</Badge>}
            </p>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-fg-muted">
              <SportBadge sport={field.sport} />
              <span>·</span>
              <span>{field.is_indoor ? t("venues.indoor") : t("venues.outdoor")}</span>
              <span>·</span>
              <span>{field.surface.replaceAll("_", " ")}</span>
              {field.players_per_side && (
                <>
                  <span>·</span>
                  <span>{t("venues.perSide", { n: field.players_per_side })}</span>
                </>
              )}
              {field.has_lighting && (
                <>
                  <span>·</span>
                  <span>{t("venues.lights")}</span>
                </>
              )}
              <span>·</span>
              <span>{t("venues.photos", { n: field.photo_count })}</span>
            </p>
          </div>
          <p className="font-semibold tabular-nums">{formatMoney(field.base_price_cents, currency, locale)}</p>
        </li>
      ))}
    </ul>
  );
}
