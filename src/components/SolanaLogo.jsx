/**
 * Solana-inspired mark: tiga bar miring yang membentuk logo Solana.
 * Memakai `currentColor` agar otomatis mengikuti tema hitam-putih.
 */
export default function SolanaLogo({ size = 24, className = "", title = "SolanaDash" }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      role="img"
      aria-label={title}
    >
      <path d="M6.5 5h17.5l3 4H9.5z" fill="currentColor" />
      <path d="M9.5 13h17.5l-3 4H6.5z" fill="currentColor" />
      <path d="M6.5 21h17.5l3 4H9.5z" fill="currentColor" />
    </svg>
  );
}
