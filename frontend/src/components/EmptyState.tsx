import type { ReactNode } from "react";

import { StateFrame } from "./StateFrame";

/** The frame for a page with nothing to show: what is missing and what to do next. */
export function EmptyState({
  title,
  message,
  action,
}: {
  title: string;
  message: string;
  action?: ReactNode;
}) {
  return (
    <StateFrame testId="empty-frame" icon="inbox" tone="primary" title={title} message={message}>
      {action}
    </StateFrame>
  );
}
