import { BadgeCheck, ShieldAlert, ShieldCheck, Users } from "lucide-react";
import { POLLUTION, VERIFICATION_LEVELS } from "@/lib/constants";
import type { Pollution, VerificationLevel } from "@/lib/types";

export function VerificationBadge({ level, compact = false }: { level: VerificationLevel; compact?: boolean }) {
  const v = VERIFICATION_LEVELS[level];
  if (level === 0) {
    return (
      <span className="chip bg-ink/5 text-muted" title={v.desc}>
        <ShieldAlert className="size-3.5" aria-hidden /> {v.label}
      </span>
    );
  }
  const Icon = level >= 2 ? ShieldCheck : BadgeCheck;
  return (
    <span className="chip bg-ok-50 text-ok" title={v.desc}>
      <Icon className="size-3.5" aria-hidden /> {compact ? v.short : v.label}
    </span>
  );
}

export function PollutionChips({ allowed }: { allowed?: Pollution[] }) {
  if (!allowed?.length) return <span className="text-sm text-muted">Not specified</span>;
  return (
    <span className="flex flex-wrap gap-1">
      {allowed.map((p) => (
        <span key={p} className={`chip ${POLLUTION[p].className}`}>
          {POLLUTION[p].label}
        </span>
      ))}
    </span>
  );
}

export function ProofLine({ lines, className = "" }: { lines: string[]; className?: string }) {
  if (!lines.length) return null;
  return (
    <p className={`flex items-center gap-1.5 text-xs font-medium text-accent-600 ${className}`}>
      <Users className="size-3.5 shrink-0" aria-hidden />
      <span>{lines.join(" · ")}</span>
    </p>
  );
}
