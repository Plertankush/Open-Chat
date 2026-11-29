"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { Icon } from "@/components/icons/icon";
import { Button } from "@/components/ui/button";
import { canGoBackInApp } from "@/lib/navigation-state";

type BackButtonProps = {
  /** Where to go when the earlier page is not part of Planwise (the page was opened from a link or a new tab), so Back never leaves the site. */
  fallbackHref?: string;
  variant?: "ghost" | "outline";
  className?: string;
};

/** Arrow button that returns to the page the person came from, not always to the home chat. */
export function BackButton({
  fallbackHref = "/",
  variant = "ghost",
  className,
}: BackButtonProps) {
  const router = useRouter();

  const handleClick = useCallback(() => {
    if (canGoBackInApp()) {
      router.back();
    } else {
      router.push(fallbackHref);
    }
  }, [fallbackHref, router]);

  return (
    <Button
      aria-label="Back"
      className={className}
      onClick={handleClick}
      size="icon-lg"
      variant={variant}
    >
      <Icon className="size-5" name="arrowLeft" />
    </Button>
  );
}
