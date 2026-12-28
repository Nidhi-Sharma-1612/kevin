"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { isOwnerPath } from "@/lib/owner-pages";

// The owner landing pages are standalone (the client's design has its own
// header and footer), so the site-wide header, footer and the spacer under
// the fixed header are left out there. Everything else renders as usual.
export default function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return isOwnerPath(pathname) ? null : <>{children}</>;
}
