"use client";

import { useState } from "react";
import { useLanguage } from "@/lib/i18n/LanguageProvider";

// Payments are by direct bank transfer only, in Naira (NGN).
// A domiciliary (USD/EUR/GBP) account will be added here when it is open.
const NGN_ACCOUNT = {
  bank: "Sterling Bank",
  accountNumber: "0143464300",
  accountName: "Joshua Olusanu",
  currency: "NGN",
};

function Row({ label, value, emphasize }: { label: string; value: string; emphasize?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-fg-muted">{label}</dt>
      <dd className={`tabular-nums text-right ${emphasize ? "font-semibold text-accent" : "text-fg"}`}>{value}</dd>
    </div>
  );
}

function CopyButton({
  value,
  copied,
  onCopy,
  label,
  doneLabel,
}: {
  value: string;
  copied: string | null;
  onCopy: (value: string) => void;
  label: string;
  doneLabel: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onCopy(value)}
      className="rounded-md border border-border px-2 py-0.5 text-xs text-fg-muted transition hover:bg-bg-card hover:text-fg"
    >
      {copied === value ? doneLabel : label}
    </button>
  );
}

export function PaymentMethodSelector({ projectCode }: { projectCode: string }) {
  const { t } = useLanguage();
  const [copied, setCopied] = useState<string | null>(null);

  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(value);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      // clipboard unavailable: the value is still visible as text
    }
  }

  return (
    <div className="rounded-lg border border-border bg-bg-raised p-4 text-left text-sm">
      <p className="mb-1 font-medium">{t("pay.bank.instructionsTitle")}</p>
      <p className="mb-3 text-xs text-fg-muted">{t("pay.bank.ngnOnly")}</p>
      <dl className="flex flex-col gap-2">
        <Row label={t("pay.bank.bank")} value={NGN_ACCOUNT.bank} />
        <div className="flex items-center justify-between gap-3">
          <dt className="text-fg-muted">{t("pay.bank.accountNumber")}</dt>
          <dd className="flex items-center gap-2">
            <span className="tabular-nums text-fg">{NGN_ACCOUNT.accountNumber}</span>
            <CopyButton value={NGN_ACCOUNT.accountNumber} copied={copied} onCopy={copy} label={t("config.done.copy")} doneLabel={t("config.done.copied")} />
          </dd>
        </div>
        <Row label={t("pay.bank.beneficiary")} value={NGN_ACCOUNT.accountName} />
        <Row label={t("pay.bank.currency")} value={NGN_ACCOUNT.currency} />
        <div className="flex items-center justify-between gap-3">
          <dt className="text-fg-muted">{t("pay.bank.reference")}</dt>
          <dd className="flex items-center gap-2">
            <span className="tabular-nums font-semibold text-accent">{projectCode}</span>
            <CopyButton value={projectCode} copied={copied} onCopy={copy} label={t("config.done.copy")} doneLabel={t("config.done.copied")} />
          </dd>
        </div>
      </dl>
      <p className="mt-4 text-xs text-fg-muted">{t("pay.bank.footnote")}</p>
    </div>
  );
}
