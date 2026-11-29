"use client";

import { Icon } from "@/components/icons/icon";
import { SettingsControlRow } from "@/components/settings/ui/settings-control-row";
import { SettingsPageIntro } from "@/components/settings/ui/settings-page-intro";
import { SettingsSection } from "@/components/settings/ui/settings-section";
import { Button } from "@/components/ui/button";
import { Meter } from "@/components/ui/meter";
import { useStorageUsage } from "@/hooks/use-storage-usage";
import { formatFileSize } from "@/lib/format-file-size";
import { CURRENT_PLAN_ID, PLANS, type Plan, USAGE_LIMITS, type UsageLimit } from "@/lib/pricing";
import { cn } from "@/lib/utils";

const currentPlan = PLANS.find((plan) => plan.id === CURRENT_PLAN_ID) ?? PLANS[0];

function MessageUsageRow({ limit }: { limit: UsageLimit }) {
  return (
    <div className="flex flex-col gap-2 px-4 py-3">
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-medium">{limit.label}</span>
        <span className="text-muted-foreground">
          {limit.used} of {limit.total} messages
        </span>
      </div>
      <Meter label={limit.label} max={limit.total} value={limit.used} />
      <span className="text-muted-foreground text-xs">Resets in {limit.resetsIn}</span>
    </div>
  );
}

/** Storage used by files, artifacts and cluster files, against what the current plan allows. */
function StorageUsage() {
  const { categories, isLoading, totalBytes } = useStorageUsage();
  const allowance = currentPlan.storageBytes;

  if (isLoading) {
    return <p className="px-4 py-3 text-muted-foreground text-sm">Counting your storage…</p>;
  }

  return (
    <>
      <div className="flex flex-col gap-2 px-4 py-3">
        <div className="flex items-baseline justify-between text-sm">
          <span className="font-medium">Used on this device</span>
          <span className="text-muted-foreground">
            {formatFileSize(totalBytes)} of {formatFileSize(allowance)}
          </span>
        </div>
        <Meter label="Storage used" max={allowance} value={totalBytes} />
      </div>
      {categories.map((category) => (
        <SettingsControlRow key={category.id} title={category.label}>
          <span className="text-muted-foreground text-sm">{formatFileSize(category.bytes)}</span>
        </SettingsControlRow>
      ))}
    </>
  );
}

function PlanCard({ plan }: { plan: Plan }) {
  const isCurrent = plan.id === CURRENT_PLAN_ID;

  return (
    <li className={cn("raised-card flex flex-col gap-4 rounded-xl p-5", isCurrent && "ring-2 ring-foreground")}>
      <div className="flex items-baseline justify-between">
        <div>
          <p className="font-semibold text-lg">{plan.name}</p>
          <p className="text-muted-foreground text-sm">{plan.tagline}</p>
        </div>
        <p className="font-semibold text-lg">
          {plan.price}
          <span className="font-normal text-muted-foreground text-sm"> / mo</span>
        </p>
      </div>
      <ul className="flex flex-col gap-2">
        {[...plan.features, `${formatFileSize(plan.storageBytes)} storage`].map((feature) => (
          <li className="flex items-center gap-3 text-sm" key={feature}>
            <Icon className="size-4 shrink-0" name="check" />
            {feature}
          </li>
        ))}
      </ul>
      <Button className="h-10 w-full" disabled variant={isCurrent ? "outline" : "default"}>
        {isCurrent ? "Your current plan" : "Coming soon"}
      </Button>
    </li>
  );
}

/**
 * Plan & Usage: the current plan, message usage, storage counted from the data kept in this browser,
 * and the plans. Message limits and prices are examples from `lib/pricing.ts`; there is no billing yet.
 */
export function PricingSection() {
  return (
    <>
      <SettingsPageIntro>Your plan, how much you have used and what each plan includes.</SettingsPageIntro>

      <SettingsSection title="Current plan">
        <SettingsControlRow description={currentPlan.tagline} title={currentPlan.name}>
          <span className="font-medium text-sm">{currentPlan.price} / mo</span>
        </SettingsControlRow>
      </SettingsSection>

      <SettingsSection description="Example numbers until paid plans launch." title="Messages">
        {USAGE_LIMITS.map((limit) => (
          <MessageUsageRow key={limit.id} limit={limit} />
        ))}
      </SettingsSection>

      <SettingsSection description="Counted from what is saved in this browser." title="Storage">
        <StorageUsage />
      </SettingsSection>

      <section className="flex flex-col gap-2">
        <h2 className="px-1 font-medium text-muted-foreground text-xs">Plans</h2>
        <ul className="flex flex-col gap-4">
          {PLANS.map((plan) => (
            <PlanCard key={plan.id} plan={plan} />
          ))}
        </ul>
      </section>

      <p className="px-1 text-muted-foreground text-xs">
        Paid plans are not available yet, so there is nothing to buy or manage. Prices and limits are examples.
      </p>
    </>
  );
}
