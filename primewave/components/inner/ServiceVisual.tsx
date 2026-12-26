import { CheckCircle2 } from "lucide-react";
import type { Service } from "@/lib/data/services";
import Image from "next/image";
import { Icon } from "@/components/ui/Icon";

const chipPositions = [
  "left-[6%] top-[14%]",
  "right-[6%] top-[46%]",
  "left-[14%] bottom-[10%]",
];

/**
 * Generated service visual: the service icon in a brand gradient, with its
 * own feature names floating around it. Uses only existing site content.
 */
export function ServiceVisual({
  service, compact = false, className = "",
}: { service: Service; compact?: boolean; className?: string }) {
  const chips = service.items.slice(0, compact ? 0 : 3);
  return (
    <div
      aria-hidden
      className={`relative w-full overflow-hidden rounded-[2rem] bg-navy shadow-lift ring-1 ring-white/10 ${compact ? "aspect-[16/7]" : "aspect-[5/4]"} ${className}`}
    >
      {service.photo && (
        <>
          <Image src={service.photo} alt="" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy/70 via-navy/15 to-transparent" />
        </>
      )}
      <div className="absolute inset-0 bg-grid-faint [background-size:48px_48px] opacity-70 [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_80%)]" />
      <div className="absolute -left-16 -top-16 h-64 w-64 rounded-full bg-royal/40 blur-3xl" />
      <div className="absolute -bottom-16 -right-10 h-56 w-56 rounded-full bg-electric/30 blur-3xl" />
      {!service.photo && (
      <div className="absolute inset-0 grid place-items-center">
        <span className={`grid place-items-center rounded-3xl bg-gradient-to-br from-royal to-electric text-white shadow-glow ${compact ? "h-20 w-20" : "h-28 w-28"}`}>
          <Icon name={service.icon} className={compact ? "h-9 w-9" : "h-12 w-12"} />
        </span>
      </div>
      )}
      {chips.map((c, i) => (
        <span
          key={c}
          className={`glass absolute flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold text-white/90 shadow-xl shadow-black/30 ${chipPositions[i] ?? ""}`}
        >
          <CheckCircle2 className="h-3.5 w-3.5 text-electric" />
          {c}
        </span>
      ))}
    </div>
  );
}
