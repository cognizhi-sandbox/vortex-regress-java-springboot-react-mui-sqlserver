import type { ReactNode } from "react";

import { Frame } from "./Frame";
import { InboxIcon } from "./icons";

/** What a page shows when it has nothing to show. */
export function EmptyFrame({
  title,
  message,
  action,
}: {
  title: string;
  message: string;
  action?: ReactNode;
}) {
  return (
    <Frame role="status" tone="primary" icon={<InboxIcon />} title={title} message={message}>
      {action}
    </Frame>
  );
}
