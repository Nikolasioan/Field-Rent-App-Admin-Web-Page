import { ButtonLink } from "@/components/Button/Button";
import { EmptyState } from "@/components/EmptyState/EmptyState";
import { useI18n } from "@/i18n/I18nProvider";

export function NotFoundPage() {
  const { t } = useI18n();
  return (
    <EmptyState icon="alert" title={t("notFound.title")}>
      <p>{t("notFound.body")}</p>
      <ButtonLink to="/" variant="primary" className="mt-4">
        {t("notFound.home")}
      </ButtonLink>
    </EmptyState>
  );
}
