import { useQuery } from "@tanstack/react-query";

import { usersApi } from "@/api/endpoints/users";
import type { UserItem } from "@/api/types";
import { Avatar } from "@/components/Avatar/Avatar";
import { Badge } from "@/components/Badge/Badge";
import type { Column } from "@/components/DataTable/DataTable";
import { FilterSelect } from "@/components/FilterSelect/FilterSelect";
import { ListView } from "@/components/ListView/ListView";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { SearchInput } from "@/components/SearchInput/SearchInput";
import { useListParams } from "@/hooks/useListParams";
import { useOptions } from "@/hooks/useOptions";
import { useI18n } from "@/i18n/I18nProvider";
import { formatDate, formatRelative } from "@/lib/format";
import { userStatusTone } from "@/lib/status";

const FILTERS = ["q", "role", "status", "sort"] as const;

export function UsersPage() {
  const { t, locale, label } = useI18n();
  const options = useOptions();
  const list = useListParams(FILTERS);

  const query = useQuery({
    queryKey: ["users", list.query],
    queryFn: ({ signal }) => usersApi.list(list.query, signal),
    placeholderData: (previous) => previous,
  });

  const columns: Column<UserItem>[] = [
    {
      key: "name",
      header: t("users.name"),
      cell: (user) => (
        <div className="flex min-w-0 items-center gap-3">
          <Avatar name={user.full_name} size="sm" />
          <div className="min-w-0">
            <p className="truncate font-medium">{user.full_name}</p>
            <p className="truncate text-xs text-fg-muted">{user.email}</p>
          </div>
        </div>
      ),
    },
    { key: "role", header: t("users.role"), cell: (user) => label("userRole", user.role), hideOnMobile: true },
    {
      key: "status",
      header: t("users.status"),
      cell: (user) => <Badge tone={userStatusTone[user.status]}>{label("userStatus", user.status)}</Badge>,
    },
    { key: "joined", header: t("users.joined"), cell: (user) => formatDate(user.created_at, locale), hideOnMobile: true },
    {
      key: "last",
      header: t("users.lastSignIn"),
      cell: (user) => (user.last_login_at ? formatRelative(user.last_login_at, locale) : t("common.never")),
      hideOnMobile: true,
    },
  ];

  return (
    <>
      <PageHeader title={t("users.title")} subtitle={t("users.subtitle")} />
      <ListView
        search={
          <SearchInput
            value={list.values.q}
            onChange={(value) => list.set("q", value)}
            placeholder={t("users.search")}
          />
        }
        toolbar={
          <>
            <FilterSelect
              label={t("users.role")}
              value={list.values.role}
              onChange={(value) => list.set("role", value)}
              options={options("userRole", ["player", "owner"])}
            />
            <FilterSelect
              label={t("users.status")}
              value={list.values.status}
              onChange={(value) => list.set("status", value)}
              options={options("userStatus", ["active", "suspended", "unverified", "deleted"])}
            />
            <FilterSelect
              label={t("users.sort")}
              value={list.values.sort || "newest"}
              onChange={(value) => list.set("sort", value === "newest" ? "" : value)}
              options={options("users.sort", ["newest", "oldest", "last_sign_in", "name"], false)}
              neutral="newest"
            />
          </>
        }
        data={query.data}
        isLoading={query.isLoading}
        error={query.error}
        onRetry={() => void query.refetch()}
        columns={columns}
        rowKey={(user) => user.id}
        rowHref={(user) => `/users/${user.id}`}
        rowLabel={(user) => user.full_name}
        caption={t("users.title")}
        onPage={list.setPage}
        filtered={list.active}
        onClear={list.clear}
      />
    </>
  );
}
