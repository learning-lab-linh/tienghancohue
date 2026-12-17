"use client";

import { Lightbulb } from "lucide-react";
import { useRef } from "react";
import { InstallAppDialog } from "./install-app-dialog";

export function InstallAppHint({ onBeforeOpen }: { onBeforeOpen?: () => void } = {}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  function openGuide() {
    onBeforeOpen?.();
    dialogRef.current?.showModal();
  }

  return (
    <>
      <button
        className="install-hint-trigger"
        type="button"
        onClick={openGuide}
        aria-haspopup="dialog"
      >
        <Lightbulb aria-hidden="true" />
        <span>Hướng dẫn cài app</span>
      </button>
      <InstallAppDialog dialogRef={dialogRef} />
    </>
  );
}
