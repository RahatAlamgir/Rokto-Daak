"use client";

import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { fetchFeedPage } from "../actions";
import type { RequestCardData } from "../queries";
import type { FeedFilters } from "../schemas";
import { RequestCard } from "./request-card";

interface LoadMoreRequestsProps {
  filters: Omit<FeedFilters, "page">;
  /** Whether the server-rendered first page was full. */
  initialHasMore: boolean;
  currentUserId?: string | null;
}

/** Appends the next pages below the server-rendered first page. */
export function LoadMoreRequests({ filters, initialHasMore, currentUserId }: LoadMoreRequestsProps) {
  const t = useTranslations("requests");
  const [items, setItems] = useState<RequestCardData[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [failed, setFailed] = useState(false);
  const [pending, startTransition] = useTransition();

  function loadMore() {
    setFailed(false);
    startTransition(async () => {
      try {
        const next = await fetchFeedPage({ ...filters, page: page + 1 });
        setItems((current) => [...current, ...next.items]);
        setPage(page + 1);
        setHasMore(next.hasMore);
      } catch {
        setFailed(true);
      }
    });
  }

  return (
    <>
      {items.map((request) => (
        <RequestCard key={request.id} request={request} currentUserId={currentUserId} />
      ))}
      {hasMore ? (
        <div className="col-span-full flex flex-col items-center gap-2">
          <Button type="button" variant="outline" size="lg" className="w-full sm:w-auto sm:min-w-56" disabled={pending} onClick={loadMore}>
            {pending ? t("loading") : t("loadMore")}
          </Button>
          {failed ? <p role="alert" className="text-sm font-medium text-danger-soft-foreground">{t("loadFailed")}</p> : null}
        </div>
      ) : null}
    </>
  );
}
