/* eslint-disable @next/next/no-img-element */

export function MascotLoading({
  message = "Đang tải…",
  description,
  overlay = false,
  className = "",
}: {
  message?: string;
  description?: string;
  overlay?: boolean;
  className?: string;
}) {
  const classes = [
    "mascot-loading",
    overlay ? "navigation-loading-overlay" : "",
    className,
  ].filter(Boolean).join(" ");

  return (
    <div aria-busy="true" aria-live="polite" className={classes} role="status">
      <img
        alt="Tiếng Hàn Thu Huế"
        height={96}
        src="/brand/tienghancohue-logo.jpg"
        width={96}
      />
      <span>{message}</span>
      {description && <p className="mascot-loading-description">{description}</p>}
    </div>
  );
}
