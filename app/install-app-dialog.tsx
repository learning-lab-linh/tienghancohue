"use client";

import { Download, Monitor, Smartphone, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import { detectInstallPlatform, installGuideSections, type InstallPlatform } from "./install-app-guide";

const platformIcons = { ios: Smartphone, android: Smartphone, desktop: Monitor } as const;

export function InstallAppDialog({
  dialogRef,
  onClose,
}: {
  dialogRef: RefObject<HTMLDialogElement | null>;
  onClose?: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  const [activePlatform, setActivePlatform] = useState<InstallPlatform>("desktop");
  const [detectedPlatform, setDetectedPlatform] = useState<InstallPlatform>("desktop");
  const initialized = useRef(false);
  const activeGuide = installGuideSections.find((section) => section.key === activePlatform) ?? installGuideSections[2];

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || initialized.current) return;
    initialized.current = true;
    const detected = detectInstallPlatform({
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      maxTouchPoints: navigator.maxTouchPoints,
    });
    setDetectedPlatform(detected);
    setActivePlatform(detected);
  }, [dialogRef]);

  if (!mounted) return null;

  return createPortal(
    <dialog
      className="install-dialog"
      ref={dialogRef}
      aria-labelledby="install-dialog-title"
      aria-describedby="install-dialog-description"
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      onClose={() => onClose?.()}
    >
      <div className="install-dialog-panel">
        <header>
          <span className="install-dialog-icon"><Download aria-hidden="true" /></span>
          <div>
            <p>CÀI TOPIK VÀO THIẾT BỊ</p>
            <h2 id="install-dialog-title">Học nhanh hơn như một ứng dụng</h2>
          </div>
          <form method="dialog">
            <button type="submit" aria-label="Đóng hướng dẫn cài đặt">
              <X aria-hidden="true" />
            </button>
          </form>
        </header>

        <p id="install-dialog-description" className="install-dialog-description">
          Không cần App Store. Mình đã chọn hướng dẫn phù hợp với thiết bị của bạn.
        </p>

        <div className="install-platform-tabs" role="tablist" aria-label="Chọn loại thiết bị">
          {installGuideSections.map((section) => {
            const Icon = platformIcons[section.key];
            return (
              <button
                type="button"
                role="tab"
                aria-selected={activePlatform === section.key}
                className={activePlatform === section.key ? "active" : ""}
                onClick={() => setActivePlatform(section.key)}
                key={section.key}
              >
                <Icon aria-hidden="true" />
                <span>{section.platform}</span>
                {detectedPlatform === section.key && <small>Thiết bị này</small>}
              </button>
            );
          })}
        </div>

        <section className="install-guide-active" role="tabpanel">
          <div className="install-guide-visual">
            <Image src={activeGuide.image} alt={activeGuide.imageAlt} width={720} height={540} />
          </div>
          <div className="install-guide-content">
            <div className="install-guide-heading">
              <div><h3>{activeGuide.platform}</h3><span>{activeGuide.browser}</span></div>
            </div>
            <ol>
              {activeGuide.steps.map((step) => <li key={step}>{step}</li>)}
            </ol>
          </div>
        </section>

        <form className="install-dialog-footer" method="dialog">
          <button type="submit">Đã hiểu</button>
        </form>
      </div>
    </dialog>,
    document.body,
  );
}
