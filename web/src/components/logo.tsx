export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden>
        <rect width="32" height="32" rx="8" fill={light ? "#fff" : "#0b3b52"} />
        {/* sawtooth factory roof */}
        <path d="M6 24V14l6 4v-4l6 4v-4l6 4v6z" fill={light ? "#0b3b52" : "#fff"} />
        <rect x="22" y="7" width="3" height="9" rx="1" fill="#e85d27" />
      </svg>
      <span className={`text-lg font-bold tracking-tight ${light ? "text-white" : "text-ink"}`}>
        audyogh
      </span>
    </span>
  );
}
