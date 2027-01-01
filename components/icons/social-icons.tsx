type IconProps = { className?: string };

// GitHub / Instagram のロゴ。lucide-react v1 でブランドアイコンが削除されたため、
// v0.511.0 (ISCライセンス) の SVG を引き継いで使用する。
export function GithubIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

export function InstagramIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

// X（旧Twitter）のロゴ。lucide-react には X ロゴがないため自前の SVG を使用する。
export function XIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" className={className}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24h-6.66l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
    </svg>
  );
}

// LINE のロゴ。lucide-react には LINE ロゴがないため自前の SVG を使用する。
export function LineIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" className={className}>
      <path d="M12 2C6.477 2 2 5.775 2 10.42c0 4.166 3.553 7.656 8.35 8.318.325.07.767.215.879.494.101.253.066.65.032.906l-.142.855c-.04.253-.196.99.867.54 1.063-.451 5.735-3.377 7.825-5.783C21.29 13.98 22 12.283 22 10.42 22 5.775 17.523 2 12 2Zm-3.5 10.858H6.86a.376.376 0 0 1-.376-.377V8.505a.377.377 0 0 1 .753 0v3.6h1.264a.377.377 0 0 1 0 .753Zm1.612-.377a.377.377 0 0 1-.753 0V8.505a.377.377 0 0 1 .753 0v3.976Zm4.478 0a.376.376 0 0 1-.27.361.37.37 0 0 1-.107.016.377.377 0 0 1-.302-.15l-2.06-2.803v2.576a.377.377 0 0 1-.753 0V8.505a.376.376 0 0 1 .27-.361.36.36 0 0 1 .106-.015.375.375 0 0 1 .301.15l2.062 2.803V8.505a.377.377 0 0 1 .753 0v3.976Zm3.115-2.365a.377.377 0 0 1 0 .753h-1.264v.836h1.264a.377.377 0 0 1 0 .753H15.56a.376.376 0 0 1-.377-.377V8.505a.376.376 0 0 1 .377-.377h1.641a.377.377 0 0 1 0 .753H16.94v.835h1.264Z" />
    </svg>
  );
}

// Facebook のロゴ。lucide-react には Facebook ロゴがないため自前の SVG を使用する。
export function FacebookIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" className={className}>
      <path d="M22 12.06C22 6.505 17.523 2 12 2S2 6.505 2 12.06c0 5.02 3.657 9.184 8.438 9.94v-7.03H7.898v-2.91h2.54V9.845c0-2.507 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562v1.877h2.773l-.443 2.91h-2.33V22c4.78-.756 8.437-4.92 8.437-9.94Z" />
    </svg>
  );
}
