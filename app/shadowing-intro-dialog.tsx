"use client";

import { Clapperboard, Headphones, Mic, Repeat2, X } from "lucide-react";
import { useEffect, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import { ShadowingLink } from "@/components/shadowing-link";
import {
  shadowingIntroCopy,
  shadowingIntroHighlights,
  shadowingIntroHref,
  shadowingIntroPosters,
} from "./shadowing-intro";
import { mascotAssets } from "./mascot-assets";

const highlightIcons = [Headphones, Clapperboard, Mic] as const;

export function ShadowingIntroDialog({
  dialogRef,
  onClose,
}: {
  dialogRef: RefObject<HTMLDialogElement | null>;
  onClose?: () => void;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) return null;

  return createPortal(
    <dialog
      className="install-dialog shadowing-intro-dialog"
      ref={dialogRef}
      aria-labelledby="shadowing-intro-title"
      aria-describedby="shadowing-intro-description"
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      onClose={() => onClose?.()}
    >
      <div className="install-dialog-panel shadowing-intro-panel">
        <header>
          <span className="install-dialog-icon shadowing-intro-icon"><Headphones aria-hidden="true" /></span>
          <div>
            <p>{shadowingIntroCopy.eyebrow}</p>
            <h2 id="shadowing-intro-title">{shadowingIntroCopy.title}</h2>
          </div>
          <form method="dialog">
            <button type="submit" aria-label={shadowingIntroCopy.closeLabel}>
              <X aria-hidden="true" />
            </button>
          </form>
        </header>

        <p id="shadowing-intro-description" className="install-dialog-description">
          {shadowingIntroCopy.description}
        </p>

        <div className="shadowing-intro-stage">
          <div className="shadowing-intro-posters" aria-hidden="true">
            {shadowingIntroPosters.map((poster) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={poster.src} src={poster.src} alt="" width={120} height={168} />
            ))}
          </div>
          <div className="shadowing-intro-invite">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={mascotAssets.speakingHero.src} alt="" width={120} height={120} />
            <span lang="ko">같이 말해 볼까요?</span>
            <small>Cùng mình luyện nói nhé!</small>
            <div className="shadowing-intro-wave" aria-hidden="true">
              {[12, 22, 34, 18, 42, 28, 16, 32, 22, 12].map((height, index) => (
                <i key={index} style={{ height }} />
              ))}
            </div>
          </div>
        </div>

        <ul className="shadowing-intro-highlights">
          {shadowingIntroHighlights.map((item, index) => {
            const Icon = highlightIcons[index] ?? Repeat2;
            return (
              <li key={item.title}>
                <Icon aria-hidden="true" />
                <div>
                  <strong>{item.title}</strong>
                  <span>{item.text}</span>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="install-dialog-footer shadowing-intro-footer">
          <form method="dialog">
            <button type="submit">{shadowingIntroCopy.laterLabel}</button>
          </form>
          <ShadowingLink className="shadowing-intro-try" href={shadowingIntroHref} onClick={() => dialogRef.current?.close()}>
            {shadowingIntroCopy.tryLabel}
          </ShadowingLink>
        </div>
      </div>
    </dialog>,
    document.body,
  );
}
