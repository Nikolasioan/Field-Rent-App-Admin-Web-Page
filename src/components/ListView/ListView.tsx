import type { ReactNode } from "react";

import type { Page } from "@/api/types";
import { Button } from "@/components/Button/Button";
import { DataTable, type Column } from "@/components/DataTable/DataTable";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { FilterChips, type Chip } from "@/components/FilterChips/FilterChips";
import { Pagination } from "@/components/Pagination/Pagination";
import { QueryState } from "@/components/QueryState/QueryState";
import { SkeletonRows } from "@/components/Skeleton/Skeleton";
import { useI18n } from "@/i18n/I18nProvider";

interface ListViewProps<T> {
  /** The search box, on its own line on phones. */
  search?: ReactNode;
  /** Compact filters (FilterSelect, DateRangeFilter) next to the search box. */
  toolbar?: ReactNode;
  /** Filters set from another page ("this venue's bookings"), each removable. */
  chips?: Chip[];
  data: Page<T> | undefined;
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
  columns: Column<T>[];
  rowKey: (row: T) => string;
  rowHref?: (row: T) => string;
  onRowClick?: (row: T) => void;
  rowLabel?: (row: T) => string;
  caption: string;
  onPage: (page: number) => void;
  /** Whether filters are applied, for the "nothing matches" message and a clear button. */
  filtered: boolean;
  onClear: () => void;
  /** Rendered instead of the table (cards, for example). */
  renderItems?: (items: T[]) => ReactNode;
}

/** A filterable, paginated list in a card: the shape of every list page in the console. */
export function ListView<T>({
  search,
  toolbar,
  chips = [],
  data,
  isLoading,
  error,
  onRetry,
  columns,
  rowKey,
  rowHref,
  onRowClick,
  rowLabel,
  caption,
  onPage,
  filtered,
  onClear,
  renderItems,
}: ListViewProps<T>) {
  const { t } = useI18n();
  return (
    <section className="rounded-2xl bg-surface ring-1 ring-line">
      {(search || toolbar || chips.length > 0) && (
        <div className="flex flex-col gap-3 border-b border-line p-3 sm:p-4">
          {(search || toolbar) && (
            <div className="flex flex-wrap items-center gap-2">
              {search && <div className="w-full min-w-56 sm:w-auto sm:flex-1 lg:max-w-sm">{search}</div>}
              {toolbar}
              {filtered && (
                <button
                  type="button"
                  onClick={onClear}
                  className="h-9 rounded-full px-3 text-sm font-medium text-fg-muted hover:bg-surface-muted hover:text-fg"
                >
                  {t("common.clearFilters")}
                </button>
              )}
            </div>
          )}
          <FilterChips chips={chips} />
        </div>
      )}
      {isLoading && !data ? (
        <SkeletonRows />
      ) : (
      <QueryState isLoading={false} error={data ? null : error} onRetry={onRetry}>
        {data && data.items.length === 0 ? (
          <EmptyState icon="search" title={filtered ? t("common.emptyFiltered") : t("common.empty")}>
            {filtered && (
              <Button variant="secondary" size="sm" onClick={onClear} className="mt-2">
                {t("common.clearFilters")}
              </Button>
            )}
          </EmptyState>
        ) : (
          data && (
            <>
              {renderItems ? (
                renderItems(data.items)
              ) : (
                <DataTable
                  columns={columns}
                  rows={data.items}
                  rowKey={rowKey}
                  rowHref={rowHref}
                  onRowClick={onRowClick}
                  rowLabel={rowLabel}
                  caption={caption}
                />
              )}
              <Pagination page={data.page} pageSize={data.page_size} total={data.total} onPage={onPage} />
            </>
          )
        )}
      </QueryState>
      )}
    </section>
  );
}
