export function Logo({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden>
        <rect width="32" height="32" rx="9" fill={light ? "#fff" : "#0b0f14"} />
        {/* sawtooth factory roof with a chimney */}
        <path d="M6 24V14l6 4v-4l6 4v-4l6 4v6z" fill={light ? "#0b0f14" : "#fff"} />
        <rect x="22" y="7" width="3" height="9" rx="1" fill="#f2581f" />
      </svg>
      {!compact && (
        <span className={`text-[19px] font-semibold tracking-[-0.03em] ${light ? "text-white" : "text-ink"}`}>
          audyogh
        </span>
      )}
    </span>
  );
}
