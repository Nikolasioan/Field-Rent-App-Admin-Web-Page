import type { ReactNode } from "react";

import { Button } from "@/components/Button/Button";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { Spinner } from "@/components/Spinner/Spinner";
import { useI18n } from "@/i18n/I18nProvider";
import { errorMessage } from "@/lib/errors";

interface QueryStateProps {
  isLoading: boolean;
  error: unknown;
  onRetry?: () => void;
  children: ReactNode;
}

/** Loading spinner, or an error with a retry button, or the content. */
export function QueryState({ isLoading, error, onRetry, children }: QueryStateProps) {
  const { t } = useI18n();
  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner label={t("common.loading")} />
      </div>
    );
  }
  if (error) {
    return (
      <EmptyState icon="alert" title={errorMessage(error, t)}>
        {onRetry && (
          <Button variant="secondary" size="sm" icon="refresh" onClick={onRetry} className="mt-2">
            {t("common.retry")}
          </Button>
        )}
      </EmptyState>
    );
  }
  return <>{children}</>;
}
