import { Link } from "react-router";

import type { Review } from "@/api/types";
import { Button } from "@/components/Button/Button";
import { Stars } from "@/components/Stars/Stars";
import { useI18n } from "@/i18n/I18nProvider";
import { formatDate } from "@/lib/format";

interface ReviewCardProps {
  review: Review;
  onRemove?: () => void;
  onRemoveReply?: () => void;
}

export function ReviewCard({ review, onRemove, onRemoveReply }: ReviewCardProps) {
  const { t, locale } = useI18n();
  const edited = new Date(review.updated_at).getTime() - new Date(review.created_at).getTime() > 60_000;
  return (
    <article className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-start">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Stars rating={review.rating} />
          <Link to={`/venues/${review.company_id}`} className="font-semibold hover:underline">
            {review.company_name}
          </Link>
        </div>
        <p className="mt-1 text-xs text-fg-muted">
          <Link to={`/users/${review.user_id}`} className="hover:underline">
            {review.author_name}
          </Link>{" "}
          · {formatDate(review.created_at, locale)}
          {edited && ` · ${t("reviews.edited")}`}
        </p>
        <p className="mt-2 whitespace-pre-line text-sm">
          {review.comment ?? <span className="italic text-fg-subtle">{t("reviews.noText")}</span>}
        </p>
        {review.owner_reply && (
          <div className="mt-3 rounded-xl border-l-2 border-accent bg-surface-muted px-3 py-2">
            <p className="text-xs font-semibold text-fg-muted">
              {t("reviews.ownerReply")} · {formatDate(review.owner_replied_at, locale)}
            </p>
            <p className="mt-1 whitespace-pre-line text-sm">{review.owner_reply}</p>
          </div>
        )}
      </div>
      {(onRemove || onRemoveReply) && (
        <div className="flex shrink-0 gap-2 sm:flex-col sm:items-end">
          {onRemove && (
            <Button size="sm" variant="secondary" onClick={onRemove}>
              {t("reviews.remove")}
            </Button>
          )}
          {onRemoveReply && (
            <Button size="sm" variant="ghost" onClick={onRemoveReply}>
              {t("reviews.removeReply")}
            </Button>
          )}
        </div>
      )}
    </article>
  );
}
