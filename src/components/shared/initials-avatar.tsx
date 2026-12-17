import { cn, getInitials } from "@/lib/utils";

export function InitialsAvatar({ name, className }: { name: string; className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700",
        className
      )}
    >
      {getInitials(name)}
    </div>
  );
}
