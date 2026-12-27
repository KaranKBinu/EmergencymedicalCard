"use client";

import { useLinkStatus } from "next/link";

export default function LinkPending() {
  const { pending } = useLinkStatus();
  return pending ? <span className="link-pending" role="status" aria-label="Opening page" /> : null;
}
