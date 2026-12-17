import { Suspense } from "react";
import { StartClient } from "./start-client";

export default function StartPage() {
  return (
    <Suspense fallback={<div className="page-loading" role="status">Đang tải trang…</div>}>
      <StartClient />
    </Suspense>
  );
}
