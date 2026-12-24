import { notFound } from "next/navigation";
import { Logo } from "@/components/Logo";
import { LanguageToggle } from "@/components/LanguageToggle";
import { ThemeToggle } from "@/components/ThemeToggle";
import { PaymentMethodSelector } from "@/components/configurator/PaymentMethodSelector";
import { getProjectByToken } from "@/lib/actions/configurator";
import { awaitingPriceConfirmation } from "@/lib/price-status";
import { formatMoney } from "@zebraish/lib/format";
import { checkRateLimit } from "@zebraish/lib/rate-limit";
import { getServerT } from "@/lib/i18n/server";

export default async function PayPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const t = await getServerT();

  // access_token is a UUID (already unguessable), but this still bounds
  // repeated token-guessing attempts against this lookup per source IP.
  if (token && !(await checkRateLimit("pay-token", 30, 300))) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-6 py-16 text-center bg-bg text-fg">
        <div className="flex w-full max-w-md items-center justify-between">
          <Logo />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <LanguageToggle />
          </div>
        </div>
        <p className="mt-8 text-sm text-fg-muted">{t("track.rateLimited")}</p>
      </div>
    );
  }

  const project = token ? await getProjectByToken(token) : null;
  if (!project) notFound();

  const alreadyPaid = !["draft", "awaiting_payment"].includes(project.status);
  const pendingPrice = awaitingPriceConfirmation(project);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 py-16 text-center bg-bg text-fg">
      <div className="flex w-full max-w-md items-center justify-between">
        <Logo />
        <LanguageToggle />
      </div>
      <div className="mt-8 w-full max-w-md rounded-2xl border border-border bg-bg-card p-8">
        <h1 className="mb-1 text-lg font-semibold">{project.project_code}</h1>
        <p className="mb-6 text-sm text-fg-muted">{project.client_name}</p>
        {pendingPrice ? null : (
          <p className="tabular-nums mb-6 text-3xl font-semibold text-accent">
            {formatMoney(Number(project.quoted_price ?? 0), project.quoted_currency ?? "EUR")}
          </p>
        )}
        {alreadyPaid ? (
          <p className="text-sm text-paid">{t("pay.page.alreadyPaid")}</p>
        ) : pendingPrice ? (
          <p className="text-sm text-fg-muted">
            We&apos;re reviewing your brief and will send you the final price, then you can pay here.
          </p>
        ) : (
          <PaymentMethodSelector projectCode={project.project_code} />
        )}
      </div>
    </div>
  );
}
