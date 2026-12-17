"use client";

import { LoginGate } from "@/components/login-gate";
import { gameLoginNotice } from "./game-auth";

export function GameAuthGate({ children }: { children: React.ReactNode }) {
  return (
    <LoginGate notice={gameLoginNotice} detail="Đăng nhập bằng Google hoặc email để bắt đầu chơi.">
      {children}
    </LoginGate>
  );
}
