"use client";

import Link, { useLinkStatus } from "next/link";
import type { ComponentProps } from "react";
import { createPortal, preload } from "react-dom";
import { mascotAssets } from "@/app/mascot-assets";
import { ShadowingLoading } from "./shadowing-loading";

function PendingFeedback() {
  const { pending } = useLinkStatus();
  // The mobile drawer closes on click. Keep feedback outside its hidden dialog.
  return pending ? createPortal(<ShadowingLoading overlay />, document.body) : null;
}

export function ShadowingLink({ children, ...props }: ComponentProps<typeof Link>) {
  preload(mascotAssets.loading.src, { as: "image" });
  return <Link {...props}>{children}<PendingFeedback /></Link>;
}
