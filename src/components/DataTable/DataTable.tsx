import type { MouseEvent, ReactNode } from "react";
import { Link, useNavigate } from "react-router";

import { Icon } from "@/components/Icon/Icon";
import { cn } from "@/lib/cn";

export interface Column<T> {
  key: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  className?: string;
  /** Left out of the phone layout (keep it to details that are also on the record's page). */
  hideOnMobile?: boolean;
  align?: "left" | "right";
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  /** Each row opens this page: the first cell is a real link (Ctrl/⌘-click opens a new tab). */
  rowHref?: (row: T) => string;
  /** For rows that open something other than a page (a dialog). */
  onRowClick?: (row: T) => void;
  rowLabel?: (row: T) => string;
  caption?: string;
}

/**
 * A table on wide screens; on phones each row becomes a card with its values labelled, so nothing
 * needs sideways scrolling.
 */
export function DataTable<T>({ columns, rows, rowKey, rowHref, onRowClick, rowLabel, caption }: DataTableProps<T>) {
  const navigate = useNavigate();
  const clickable = Boolean(rowHref || onRowClick);

  const open = (event: MouseEvent, row: T) => {
    // Let links, buttons and text selection behave normally.
    if ((event.target as HTMLElement).closest("a, button") || window.getSelection()?.toString()) return;
    if (rowHref) {
      if (event.metaKey || event.ctrlKey) window.open(rowHref(row), "_blank", "noopener");
      else navigate(rowHref(row));
    } else onRowClick?.(row);
  };

  return (
    <table className="w-full border-separate border-spacing-0 text-left text-sm">
      {caption && <caption className="sr-only">{caption}</caption>}
      <thead className="max-md:hidden">
        <tr>
          {columns.map((column) => (
            <th
              key={column.key}
              scope="col"
              className={cn(
                "border-b border-line bg-surface-muted/60 px-4 py-2.5 text-xs font-semibold text-fg-muted first:pl-5",
                column.align === "right" && "text-right",
                column.className,
              )}
            >
              {column.header}
            </th>
          ))}
          {clickable && <th className="w-8 border-b border-line bg-surface-muted/60" aria-hidden="true" />}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr
            key={rowKey(row)}
            onClick={clickable ? (event) => open(event, row) : undefined}
            onKeyDown={
              onRowClick && !rowHref
                ? (event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      onRowClick(row);
                    }
                  }
                : undefined
            }
            tabIndex={onRowClick && !rowHref ? 0 : undefined}
            aria-label={onRowClick && !rowHref && rowLabel ? rowLabel(row) : undefined}
            className={cn(
              "group max-md:grid max-md:gap-1.5 max-md:border-b max-md:border-line max-md:px-4 max-md:py-3.5 max-md:last:border-b-0",
              clickable && "cursor-pointer transition-colors hover:bg-surface-muted/70 focus-visible:bg-surface-muted",
            )}
          >
            {columns.map((column, index) => (
              <td
                key={column.key}
                data-label={index === 0 ? undefined : String(typeof column.header === "string" ? column.header : "")}
                className={cn(
                  "border-b border-line px-4 py-3 align-middle text-fg first:pl-5 group-last:border-b-0",
                  "max-md:border-0 max-md:p-0 max-md:first:pl-0",
                  index > 0 &&
                    "max-md:flex max-md:items-center max-md:justify-between max-md:gap-4 max-md:text-right max-md:before:shrink-0 max-md:before:text-xs max-md:before:text-fg-subtle max-md:before:content-[attr(data-label)]",
                  column.hideOnMobile && "max-md:hidden",
                  column.align === "right" && "text-right tabular-nums",
                  column.className,
                )}
              >
                {index === 0 && rowHref ? (
                  <Link to={rowHref(row)} className="-m-1 block rounded-md p-1 outline-none focus-visible:ring-2 focus-visible:ring-accent">
                    {column.cell(row)}
                  </Link>
                ) : (
                  column.cell(row)
                )}
              </td>
            ))}
            {clickable && (
              <td className="border-b border-line pr-4 text-fg-subtle group-last:border-b-0 max-md:hidden" aria-hidden="true">
                <Icon name="chevronRight" size={16} className="opacity-0 transition-opacity group-hover:opacity-100" />
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
