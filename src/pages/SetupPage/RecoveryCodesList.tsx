import { Button } from "@/components/Button/Button";
import { CopyButton } from "@/components/CopyButton/CopyButton";
import { useI18n } from "@/i18n/I18nProvider";

/** Recovery codes shown once, with copy and download. Also used on the account page. */
export function RecoveryCodesList({ codes }: { codes: string[] }) {
  const { t } = useI18n();

  const download = () => {
    const text = `SportSpot Admin recovery codes\n${new Date().toISOString().slice(0, 10)}\n\n${codes.join("\n")}\n`;
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "sportspot-admin-recovery-codes.txt";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-3">
      <ol className="grid grid-cols-2 gap-2 rounded-xl bg-surface-muted p-4 font-mono text-sm">
        {codes.map((code) => (
          <li key={code} className="select-all">
            {code}
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={codes.join("\n")} />
        <Button variant="secondary" size="sm" icon="download" onClick={download}>
          {t("setup.download")}
        </Button>
      </div>
    </div>
  );
}
