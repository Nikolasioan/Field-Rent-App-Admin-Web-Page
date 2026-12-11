import { useState } from "react";

import { Button } from "@/components/Button/Button";
import { useI18n } from "@/i18n/I18nProvider";

export function CopyButton({ text, label }: { text: string; label?: string }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  return (
    <Button
      variant="secondary"
      size="sm"
      icon={copied ? "check" : "copy"}
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      }}
    >
      {copied ? t("common.copied") : (label ?? t("common.copy"))}
    </Button>
  );
}
