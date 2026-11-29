"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import useSWR from "swr";
import { Icon } from "@/components/icons/icon";
import { Input } from "@/components/ui/input";
import { fetcher } from "@/lib/api/client";
import { groupChatsIntoSections } from "@/lib/chat-sections";
import type { ChatHistory } from "./sidebar-history";
import { BackButton } from "@/components/shared/back-button";

const SEARCH_LIMIT = 100;
const SEARCH_KEY = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/api/history?limit=${SEARCH_LIMIT}`;

/** Search page: a search box and the saved chats, Pinned first. Opened from the sidebar's search button. */
export function SearchPage() {
  const { data } = useSWR<ChatHistory>(SEARCH_KEY, fetcher);
  const [query, setQuery] = useState("");

  const handleQueryChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setQuery(event.target.value);
    },
    []
  );

  const search = query.trim().toLowerCase();
  const chats = (data?.chats ?? []).filter((chat) =>
    chat.title.toLowerCase().includes(search)
  );

  return (
    <div className="flex h-dvh flex-col overflow-y-auto bg-background">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 pt-4 pb-16 md:pt-10">
        <div className="flex items-center gap-3">
          <BackButton className="md:hidden" variant="outline" />
          <h1 className="font-semibold text-2xl tracking-tight">Search</h1>
        </div>

        <div className="relative">
          <Icon
            className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-foreground"
            name="search"
          />
          <Input
            autoFocus
            className="h-11 pl-10"
            onChange={handleQueryChange}
            placeholder="Search chats"
            value={query}
          />
        </div>

        {chats.length === 0 ? (
          <p className="py-10 text-center text-muted-foreground text-sm">
            {search ? "No chat matches your search." : "No chats yet."}
          </p>
        ) : (
          groupChatsIntoSections(chats).map((section) => (
            <section className="flex flex-col gap-1" key={section.label}>
              <h2 className="px-1 pb-1 font-medium text-muted-foreground text-xs">
                {section.label}
              </h2>
              {section.chats.map((chat) => (
                <Link
                  className="flex h-11 items-center gap-3 rounded-lg px-2.5 text-sm transition-colors hover:bg-accent"
                  href={`/chat/${chat.id}`}
                  key={chat.id}
                >
                  <Icon className="size-5 shrink-0" name="chat" />
                  <span className="min-w-0 flex-1 truncate">{chat.title}</span>
                </Link>
              ))}
            </section>
          ))
        )}
      </div>
    </div>
  );
}
