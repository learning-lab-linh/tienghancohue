"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import styles from "./shadowing-error.module.css";

export default function ShadowingError({ reset }: { reset: () => void }) {
  return <section className={styles.page} role="alert">
    <img src="/brand/tienghancohue-logo.jpg" alt="Tiếng Hàn Thu Huế" width={96} height={96} />
    <h2>Chưa tải được Shadowing</h2>
    <p>Nội dung tạm thời chưa tải được. Bạn có thể thử lại sau một chút hoặc quay về trang học tập.</p>
    <div className={styles.actions}>
      <button type="button" onClick={reset}>Thử lại</button>
      <Link href="/study">Về trang học tập</Link>
    </div>
  </section>;
}
