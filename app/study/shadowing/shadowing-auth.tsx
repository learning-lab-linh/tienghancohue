"use client";

import { LoginGate } from "@/components/login-gate";
import { needsSignedMedia } from "@/lib/media";

export function ShadowingAuthGate({ children }: { children: React.ReactNode }) {
  if (!needsSignedMedia()) return children;
  return (
    <LoginGate
      notice="Đăng nhập để luyện Shadowing"
      detail="Video bài luyện chỉ mở cho tài khoản đã đăng nhập. Liên kết xem có hạn, không dùng được mãi."
    >
      {children}
    </LoginGate>
  );
}
