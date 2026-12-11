import type { ReactNode } from "react";

import type { Page } from "@/api/types";
import { Button } from "@/components/Button/Button";
import { DataTable, type Column } from "@/components/DataTable/DataTable";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { Pagination } from "@/components/Pagination/Pagination";
import { QueryState } from "@/components/QueryState/QueryState";
import { useI18n } from "@/i18n/I18nProvider";

interface ListViewProps<T> {
  /** Search box and filters, shown above the table. */
  toolbar?: ReactNode;
  data: Page<T> | undefined;
  isLoading: boolean;
  error: unknown;
  onRetry: () => void;
  columns: Column<T>[];
  rowKey: (row: T) => string;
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
  toolbar,
  data,
  isLoading,
  error,
  onRetry,
  columns,
  rowKey,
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
      {toolbar && <div className="flex flex-wrap items-end gap-3 border-b border-line p-4">{toolbar}</div>}
      <QueryState isLoading={isLoading && !data} error={data ? null : error} onRetry={onRetry}>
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
    </section>
  );
}
