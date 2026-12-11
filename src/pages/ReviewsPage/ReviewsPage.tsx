import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { reviewsApi } from "@/api/endpoints/reviews";
import type { Review } from "@/api/types";
import { useSession } from "@/auth/SessionProvider";
import { useAdminAction } from "@/auth/useAdminAction";
import { ActionDialog } from "@/components/ActionDialog/ActionDialog";
import { Checkbox } from "@/components/Checkbox/Checkbox";
import { FilterSelect } from "@/components/FilterSelect/FilterSelect";
import { ListView } from "@/components/ListView/ListView";
import { PageHeader } from "@/components/PageHeader/PageHeader";
import { SearchInput } from "@/components/SearchInput/SearchInput";
import { useListParams } from "@/hooks/useListParams";
import { useOptions } from "@/hooks/useOptions";
import { useLinkedFilterChips } from "@/hooks/useLinkedFilterChips";
import { useI18n } from "@/i18n/I18nProvider";

import { ReviewCard } from "./ReviewCard";

const FILTERS = ["q", "rating_max", "has_reply", "company_id", "user_id", "sort"] as const;
type Pending = { kind: "review" | "reply"; review: Review } | null;

export function ReviewsPage() {
  const { t } = useI18n();
  const { can } = useSession();
  const options = useOptions();
  const run = useAdminAction();
  const list = useListParams(FILTERS, 20);
  const chips = useLinkedFilterChips(list.values, list.set);
  const [pending, setPending] = useState<Pending>(null);
  const [notify, setNotify] = useState(true);

  const query = useQuery({
    queryKey: ["reviews", list.query],
    queryFn: ({ signal }) => reviewsApi.list(list.query, signal),
    placeholderData: (previous) => previous,
  });

  const moderate = can("moderate_content");
  const ask = (kind: "review" | "reply", review: Review) => {
    setNotify(true);
    setPending({ kind, review });
  };

  return (
    <>
      <PageHeader title={t("reviews.title")} subtitle={t("reviews.subtitle")} />
      <ListView
        search={
          <SearchInput
            value={list.values.q}
            onChange={(value) => list.set("q", value)}
            placeholder={t("reviews.search")}
          />
        }
        chips={chips}
        toolbar={
          <>
            <FilterSelect
              label={t("reviews.ratingMax")}
              value={list.values.rating_max}
              onChange={(value) => list.set("rating_max", value)}
              options={[
                { value: "", label: t("common.all") },
                ...[1, 2, 3, 4].map((n) => ({ value: String(n), label: t("reviews.atMost", { n }) })),
              ]}
            />
            <FilterSelect
              label={t("reviews.ownerReply")}
              value={list.values.has_reply}
              onChange={(value) => list.set("has_reply", value)}
              options={[
                { value: "", label: t("common.all") },
                { value: "true", label: t("reviews.withReply") },
                { value: "false", label: t("reviews.withoutReply") },
              ]}
            />
            <FilterSelect
              label={t("users.sort")}
              value={list.values.sort || "newest"}
              onChange={(value) => list.set("sort", value === "newest" ? "" : value)}
              options={options("reviews.sort", ["newest", "lowest"], false)}
              neutral="newest"
            />
          </>
        }
        data={query.data}
        isLoading={query.isLoading}
        error={query.error}
        onRetry={() => void query.refetch()}
        columns={[]}
        rowKey={(review) => review.id}
        caption={t("reviews.title")}
        onPage={list.setPage}
        filtered={list.active}
        onClear={list.clear}
        renderItems={(items) => (
          <ul className="divide-y divide-line">
            {items.map((review) => (
              <li key={review.id}>
                <ReviewCard
                  review={review}
                  onRemove={moderate ? () => ask("review", review) : undefined}
                  onRemoveReply={moderate && review.owner_reply ? () => ask("reply", review) : undefined}
                />
              </li>
            ))}
          </ul>
        )}
      />

      <ActionDialog
        open={pending !== null}
        onClose={() => setPending(null)}
        title={pending?.kind === "reply" ? t("reviews.removeReply") : t("reviews.remove")}
        description={pending?.kind === "reply" ? t("reviews.removeReplyHint") : t("reviews.removeHint")}
        confirmLabel={pending?.kind === "reply" ? t("reviews.removeReply") : t("reviews.remove")}
        tone="danger"
        onConfirm={(reason) => {
          if (!pending) return Promise.resolve();
          const { kind, review } = pending;
          return kind === "reply"
            ? run(() => reviewsApi.removeReply(review.id, reason, notify), {
                success: t("reviews.done.replyRemoved"),
                invalidate: [["reviews"]],
              })
            : run(() => reviewsApi.remove(review.id, reason, notify), {
                success: t("reviews.done.removed"),
                invalidate: [["reviews"], ["venue", review.company_id], ["dashboard"]],
              });
        }}
      >
        <Checkbox checked={notify} onChange={setNotify} label={t("common.notify")} />
      </ActionDialog>
    </>
  );
}
