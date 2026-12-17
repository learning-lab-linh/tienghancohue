import { MascotLoading } from "./mascot-loading";

export function ShadowingLoading({ overlay = false }: { overlay?: boolean }) {
  return <MascotLoading
    message="Đang tải Shadowing…"
    description="Mình đang chuẩn bị nội dung luyện nghe và nói cho bạn."
    className={`shadowing-loading ${overlay ? "" : "page-loading"}`}
    overlay={overlay}
  />;
}
