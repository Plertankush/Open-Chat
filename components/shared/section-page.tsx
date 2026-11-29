"use client";

import Link from "next/link";
import {
  type ChangeEvent,
  type ReactNode,
  useCallback,
  useState,
} from "react";
import { Icon, type IconName } from "@/components/icons/icon";
import { BackButton } from "@/components/shared/back-button";
import { IconTile } from "@/components/shared/section-list";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type SectionSearch = {
  value: string;
  onChange: (value: string) => void;
  /** Accessible name and placeholder of the search box. */
  label: string;
};

type SectionPageProps = {
  title: string;
  /** One line under the title. */
  description?: string;
  /** Icon shown in a tile to the left of the title (a cluster page). */
  icon?: IconName;
  /** Search icon in the header. It opens a search box under the header. */
  search?: SectionSearch;
  /** Buttons on the right of the header, after the search icon: usually `SectionAddButton` or a menu. */
  action?: ReactNode;
  children: ReactNode;
};

type SectionAddButtonProps = {
  label: string;
  onClick?: () => void;
  /** Makes the button a link instead. */
  href?: string;
};

/** Round accent "+" button of a section page header. */
export function SectionAddButton({ label, onClick, href }: SectionAddButtonProps) {
  const icon = <Icon className="size-5" name="plus" />;

  return (
    <Button
      aria-label={label}
      asChild={Boolean(href)}
      className="rounded-full"
      onClick={onClick}
      size="icon-lg"
    >
      {href ? <Link href={href}>{icon}</Link> : icon}
    </Button>
  );
}

function SearchBox({ search }: { search: SectionSearch }) {
  const { onChange, label, value } = search;

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      onChange(event.target.value);
    },
    [onChange]
  );

  return (
    <Input
      aria-label={label}
      autoFocus
      className="h-11"
      onChange={handleChange}
      placeholder={label}
      value={value}
    />
  );
}

/**
 * Frame of a page that sits next to the chat and shares its sidebar (Clusters, Skills, Artifacts, Library):
 * header with back arrow, search icon and action, then the title and the content.
 */
export function SectionPage({
  title,
  description,
  icon,
  search,
  action,
  children,
}: SectionPageProps) {
  const [isSearching, setIsSearching] = useState(false);
  const clearSearch = search?.onChange;

  const handleToggleSearch = useCallback(() => {
    if (isSearching) {
      clearSearch?.("");
    }
    setIsSearching((open) => !open);
  }, [clearSearch, isSearching]);

  return (
    <div className="flex h-dvh flex-col overflow-y-auto bg-background">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-5 px-4 pt-3 pb-24 md:pt-10">
        <div className="flex h-10 items-center justify-between">
          <BackButton className="-ml-2 md:hidden" />
          <div className="ml-auto flex items-center gap-2">
            {search ? (
              <Button
                aria-label="Search"
                aria-pressed={isSearching}
                onClick={handleToggleSearch}
                size="icon-lg"
                variant="ghost"
              >
                <Icon className="size-5" name="search" />
              </Button>
            ) : null}
            {action}
          </div>
        </div>

        <div className="flex items-center gap-4">
          {icon ? (
            <IconTile className="size-16 rounded-2xl">
              <Icon className="size-8" name={icon} />
            </IconTile>
          ) : null}
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h1 className="truncate font-bold text-3xl tracking-tight">
              {title}
            </h1>
            {description ? (
              <p className="text-muted-foreground text-base">{description}</p>
            ) : null}
          </div>
        </div>

        {search && isSearching ? <SearchBox search={search} /> : null}
        {children}
      </div>
    </div>
  );
}
