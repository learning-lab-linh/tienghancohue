import type { ReactNode } from "react";
export function LoginGate({ children }: { children: ReactNode; notice?: string; detail?: string }) { return <>{children}</>; }
