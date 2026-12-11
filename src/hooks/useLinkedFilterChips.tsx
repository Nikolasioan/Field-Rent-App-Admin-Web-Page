import { useQuery } from "@tanstack/react-query";

import { usersApi } from "@/api/endpoints/users";
import { venuesApi } from "@/api/endpoints/venues";
import type { Chip } from "@/components/FilterChips/FilterChips";
import { useI18n } from "@/i18n/I18nProvider";

type Linked = "company_id" | "user_id" | "owner_id" | "target_id";

/**
 * Filters that arrive from another page as ids ("this venue's bookings"), shown as removable chips
 * with the venue's or person's name instead of an id.
 */
export function useLinkedFilterChips<K extends string>(
  listValues: Record<K, string>,
  setValue: (key: K, value: string) => void,
): Chip[] {
  const { t } = useI18n();
  const values = listValues as Partial<Record<Linked, string>>;
  const set = (key: Linked, value: string) => setValue(key as unknown as K, value);
  const venueId = values.company_id ?? "";
  const personId = values.user_id || values.owner_id || "";

  const venue = useQuery({
    queryKey: ["venue", venueId],
    queryFn: ({ signal }) => venuesApi.get(venueId, signal),
    enabled: Boolean(venueId),
    staleTime: 60_000,
  });
  const person = useQuery({
    queryKey: ["user", personId],
    queryFn: ({ signal }) => usersApi.get(personId, signal),
    enabled: Boolean(personId),
    staleTime: 60_000,
  });

  const chips: Chip[] = [];
  const name = (loaded: string | undefined, id: string) => loaded ?? `${id.slice(0, 8)}…`;
  if (venueId)
    chips.push({
      key: "company_id",
      label: `${t("bookings.venue")}: ${name(venue.data?.name, venueId)}`,
      onRemove: () => set("company_id", ""),
    });
  for (const key of ["user_id", "owner_id"] as const) {
    const id = values[key];
    if (id)
      chips.push({
        key,
        label: `${t(key === "owner_id" ? "venues.owner" : "users.person")}: ${name(person.data?.full_name, id)}`,
        onRemove: () => set(key, ""),
      });
  }
  if (values.target_id)
    chips.push({
      key: "target_id",
      label: `${t("audit.target")}: ${values.target_id.slice(0, 8)}…`,
      onRemove: () => set("target_id", ""),
    });
  return chips;
}
