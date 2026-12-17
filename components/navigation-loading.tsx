"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { MascotLoading } from "./mascot-loading";

function isInternalHref(href: string | null) {
  if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return false;
  if (href.startsWith("http")) return href.startsWith(window.location.origin);
  return href.startsWith("/");
}

export function NavigationLoading() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams.toString();
  const [pending, setPending] = useState(false);

  useEffect(() => {
    setPending(false);
  }, [pathname, search]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const anchor = (event.target as Element | null)?.closest("a");
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;

      const href = anchor.getAttribute("href");
      if (!isInternalHref(href)) return;

      const next = new URL(href!, window.location.origin);
      const current = `${pathname}${search ? `?${search}` : ""}`;
      const target = `${next.pathname}${next.search}`;
      if (target === current) return;

      setPending(true);
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [pathname, search]);

  if (!pending) return null;

  return <MascotLoading message="Đang chuyển trang…" overlay />;
}
